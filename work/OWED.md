# OWED: what every owner says is not done or stands in

State: OWED rev 1, written Dec 3, 2026, 2:32 AM MT by the mapper (`/root/phase1_mapper`), kept as `work/CONTRACT-3-ASKS.md` is: on `agent/phase2-map`, newest state in place, made again at each landing. Main is `d3960359` (T21). Every branch was fetched at 2:16 AM MT; the revs of section 5 are what was read.

Labels: MEASURED (I ran it or read the tree), STATED (a file says it; the file and line stand in the row), UNKNOWN. A row's words are its owner's, STATED by the file and line of the row, unless the row says MEASURED. No row was placed by a guess: a wait or a gate line I could not read off a file is UNKNOWN.

How to read a row:

- File and line: `R` is the owner's own report, `work/reports/<agent>.md`, on the branch and rev of section 5. A path with (main) is on `d3960359`.
- Waits on: CONTRACT 3 (with the ask's id in `work/CONTRACT-3-ASKS.md`), CONTRACT 4, the data (DV14 or DV15 on main, or a thing the data agent has not laid), another owner by name, the lead (a landing, an order, a question with its pick), Brandon, nothing (the owner's next work), UNKNOWN, or not owed (a thing skipped or standing in by design, listed because the order asks for every one).
- Gate line: the measure that is red or not built without it (M1 to M13, M15), `plays` (the blockout plays), `parts` (every part registered), `judged` (the judged list). `none`: a rule's detail or a picture that no line of the Phase 2 gate reads (`kit/07-QUALITY-BAR.md` l.33 to l.47, l.71).

## 1. Counts (MEASURED by the script that wrote this file, over the rows of section 3)

189 rows. By what it waits on: CONTRACT 3 37, CONTRACT 4 2, the data 18, another owner 26, the lead 24, Brandon 4, nothing 33, UNKNOWN 36, not owed 9.

| Owner | Rows | CONTRACT 3 | CONTRACT 4 | the data | another owner | the lead | Brandon | nothing | UNKNOWN | not owed |
|---|---|---|---|---|---|---|---|---|---|---|
| A contract_builder | 4 |  |  |  | 1 |  |  | 1 |  | 2 |
| B rider_field_builder | 9 | 6 |  | 1 |  |  |  | 2 |  |  |
| C weapons_builder | 12 | 1 |  | 1 |  |  |  | 3 | 6 | 1 |
| C2 weapons_helper | 2 | 1 |  |  |  | 1 |  |  |  |  |
| D enemies_builder | 17 | 5 |  | 4 | 1 |  |  | 2 | 5 |  |
| D2 elites_builder | 7 | 2 | 1 | 2 | 1 |  |  |  | 1 |  |
| E cards_chests_builder | 5 | 1 |  |  | 3 |  |  | 1 |  |  |
| F scene_builder | 7 | 2 |  |  | 1 | 3 |  |  | 1 |  |
| G screens_app_builder | 11 |  |  | 1 |  |  |  | 5 | 4 | 1 |
| G2 screens_helper_2 | 6 |  |  | 1 | 2 |  |  |  | 2 | 1 |
| G3 screens_helper_3 | 8 | 1 |  |  | 3 |  |  |  | 4 |  |
| H riders_builder | 8 | 1 |  |  | 1 | 2 |  | 2 | 2 |  |
| I capture_replay_builder | 6 |  |  |  |  | 4 |  | 2 |  |  |
| J boss_builder | 8 | 1 |  |  | 2 | 1 |  | 1 | 3 |  |
| J2 boss_roles_builder | 12 | 6 |  | 4 | 1 |  |  |  | 1 |  |
| L1 lords_builder | 6 | 2 |  | 1 |  |  |  | 3 |  |  |
| L2 sample_mapper | 5 | 2 |  |  |  | 2 |  | 1 |  |  |
| DATA pipeline_builder | 10 | 1 |  |  |  | 1 |  | 5 | 3 |  |
| S1 core_math_builder | 4 | 2 |  |  | 1 |  |  |  |  | 1 |
| T1 tools_builder | 6 |  |  |  |  | 3 |  | 1 |  | 2 |
| V1 scaffold_builder | 8 |  | 1 | 1 | 3 |  |  | 2 | 1 |  |
| K1 sandbox_prober | 4 |  |  | 1 | 1 | 1 | 1 |  |  |  |
| R1 phase1_mapper | 4 |  |  | 1 | 1 | 1 |  |  |  | 1 |
| Q bodies_builder | 6 | 1 |  |  | 1 | 2 |  | 1 | 1 |  |
| Q floors_builder | 5 | 1 |  |  |  | 2 | 1 | 1 |  |  |
| Q sheets_builder | 4 | 1 |  |  | 2 |  | 1 |  |  |  |
| the lead | 2 |  |  |  | 1 |  | 1 |  |  |  |
| no owner named | 3 |  |  |  |  | 1 |  |  | 2 |  |
| all | 189 | 37 | 2 | 18 | 26 | 24 | 4 | 33 | 36 | 9 |

By the gate line it blocks (a row may block more than one; rows not owed are left out):

| Gate line | Rows | Of them wait on nothing | The rows |
|---|---|---|---|
| M1 | 4 | 1 | O5 O54 O98 O104 |
| M2 | 1 | 0 | O166 |
| M4 | 3 | 2 | O89 O94 O100 |
| M5 | 3 | 1 | O89 O92 O94 |
| M6 | 1 | 0 | O96 |
| M7 | 6 | 0 | O66 O67 O77 O79 O87 O188 |
| M8 | 2 | 0 | O71 O134 |
| M9 | 8 | 2 | O1 O29 O30 O31 O39 O109 O134 O187 |
| M10 | 10 | 3 | O1 O22 O26 O61 O73 O90 O140 O144 O145 O146 |
| M11 | 9 | 2 | O64 O82 O88 O134 O154 O155 O156 O157 O158 |
| M12 | 10 | 2 | O10 O13 O73 O134 O159 O160 O161 O162 O163 O164 |
| M13 | 2 | 1 | O64 O162 |
| M15 | 1 | 0 | O148 |
| plays | 32 | 9 | O1 O2 O5 O8 O9 O14 O28 O30 O31 O35 O51 O53 O60 O62 O64 O65 O67 O68 O81 O82 O86 O91 O93 O103 O106 O109 O110 O118 O122 O129 O186 O189 |
| parts | 5 | 0 | O62 O63 O143 O166 O168 |
| judged | 5 | 0 | O97 O98 O99 O101 O185 |
| none | 97 | 17 | (not listed) |
| UNKNOWN | 1 | 0 | O95 |

M3 has no row: no owner names a thing owed to it, and I did not run `npm run data` on `d3960359`.

## 2. The owners' next work: the rows that wait on nothing

- A contract_builder (1): O1 CONTRACT 3 itself
- B rider_field_builder (2): O5 B SHOVE (addendum 008, five bounds) and the camera that reads the boss's offset alone; O7 The cost of the two walks a tick while a wall stops a shove
- C weapons_builder (3): O14 One green rev for agent/weapons and agent/weapons-2 on T21 (2c7c1f7 was not listed while run-wall.test.ts was ; O15 A `.real.test.ts` for each of the four new fusions; O24 A reader of the Freeze in `frame.ts` (`frostfire_maelstrom.ts` reads `status.frozenUntil` by name until then)
- D enemies_builder (2): O28 The wiring of the hands into the module (the reader's switch in `bodies.ts`, a summon's no XP and no loot by `; O29 M9's mend of the regular Hook's tell hazard (the module's own six cards, the old code)
- E cards_chests_builder (1): O55 The loan (exact-rules, section E) has no ride of the real rules
- G screens_app_builder (5): O64 The road past Loadout, the five run screens' wiring, the save's three calls, the packs' door, the mapper's two; O65 The Settings have no binder; O68 A list that scrolls sideways does not scroll (the World map's lands, the Store's stock); O69 G2's asks 1, 2, 4 and the prober's (a `line` piece not drawn; a `free` box and a pill not sized to their words; O73 No screen sends an `app.*` signal to the sound; the app does not make the engine (no tap, no cover, `audio_mut
- H riders_builder (2): O89 The replays recorded again and LA1.1 ridden again on d3960359's data set. STATED by the lead, 2; O90 `npm run bots` does not print the sound count; `bots/command.ts` does not call `readTargetsMore`; `bots/index.
- I capture_replay_builder (2): O100 `judged/` is not read by M4's proof (`committedReplays` reads `replays/` alone); O102 No test rides a level for the setter
- J boss_builder (1): O103 J OVER (addendum 008) and J STEER
- L1 lords_builder (3): O123 J's `wayOut` and B's shove (addendum 008, rule 3) not yet read against the lords; O124 The ring-lock measure of addendum 007, rule 8; O125 D7's rotation is written and not proven; D7 by the wall ("legal interior point")
- L2 sample_mapper (1): O129 The lords of lands 6, 7 and 8
- DATA pipeline_builder (5): O135 The measures of a form beyond the common ones; O136 The elites' veteran trims named apart; a second class in the elites' view; O137 A view `runnerLand(land)`; O139 The screens helper's parsed locks, mount land, value kind, charge setting; the lesson-showing rules; O141 A view of `lord_hit_land_mult` by all eight lands
- T1 tools_builder (1): O150 MARKS
- V1 scaffold_builder (2): O157 H6 in full; O160 The lost graphics context survived, in `src/core/` with the packs owner
- Q bodies_builder (1): O174 The plan's line on gaps narrower than two pixels (`derive.py`); the keys' faults of RECIPE.md; the Gargoyle Ho
- Q floors_builder (1): O178 The props (crate, food barrel)

## 3. The rows

### A contract_builder (4)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O1 | CONTRACT 3 itself: the cut from ASKS rev 18 (66 confirmed, 4 open with picks, 5 with no cut, 3 for CONTRACT 4). STATED by the lead, 2:08 AM MT: "ASKS rev 18 is with A for the cut" | `work/CONTRACT-3-ASKS.md` (agent/phase2-map), section 1 | nothing | plays, M9, M10 |
| O2 | The bed over every level (A2 of the map: one ride a level, 80 of 80 end). No report file of A is pushed under `work/reports/`, so its own NOT DONE is UNKNOWN | `work/PHASE-2-MAP.md` l.176 | riders_builder (the ride without a cell) | plays |
| O3 | Skipped by design, 28 tests: in seven suites of the bed (run-away twice, run-every-tick, run-purchases, run-wall, run-wide-block, run-wide) the other order of module construction (1 a suite) and the three tests of the save at a checkpoint: `suite.more` is set on the scripted steer alone, where they run | `tests/sim/integration/suite.ts` l.68, l.86; `run-scripted.test.ts` l.6 | not owed: by design | none |
| O4 | Skipped by design, 1 test: "addendum 005, rule 7: the giant cries ..." for the rider who steers straight away (`rally` false: the giant can call no helper on him) | `tests/sim/integration/fight.ts` l.42 | not owed: by design | none |

### B rider_field_builder (9)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O5 | B SHOVE (addendum 008, five bounds) and the camera that reads the boss's offset alone: built on a trial, on no branch; "lands as one commit after T21 LANDED" | R l.55 | nothing (T21 landed) | M1 (J's RINGSPOT is red on the bed without it: boss_builder.md l.82), plays |
| O6 | The Herald gives no shove while its stilts are planted wide: the state carries no mark of that stance | R l.56 | CONTRACT 3: "it needs a field of the contract"; no line of ASKS names it (MEASURED by search) | none |
| O7 | The cost of the two walks a tick while a wall stops a shove: not timed | R l.57 | nothing | none |
| O8 | Two solids that touch make a corner the t21 hold does not close (0.00005 L inside): "it goes with B1", on walled maps | R l.59 | CONTRACT 3: S2 (the walled maps) | plays |
| O9 | B1 of the map: the pickups beyond the six, the mounts' differences, the fields of lands 2 to 8 | `work/PHASE-2-MAP.md` l.177 | the data: the pickups and mounts tables (DV15, not on main) and S2 | plays |
| O10 | One rise routine that takes its source, with `extra_try_used` in the run's state | scaffold_builder.md l.111; ASKS R2 | CONTRACT 3: R2 | M12 (M12.17) |
| O11 | skip: on a Walled Courtyard every breakable is laid inside the walls and free of the eight pillars ("SKIPPED until B1 builds the walled maps") | `tests/sim/field/pickups.test.ts` l.167 (agent/rider-field) | CONTRACT 3: S2 | none |
| O12 | skip: a gem, a coin and a pickup dropped on a solid laid for a time are laid free of it | `tests/sim/field/pickups.test.ts` l.189 (agent/rider-field) | CONTRACT 3: S1 | none |
| O13 | skip, 7 tests of the rise by its two sources ("SKIPPED until B1": `extraTryUsed` in the run's state, `rider.rise`, `stats.rises`) | `tests/sim/rider/rise.test.ts` l.93, l.100, l.114, l.133, l.143, l.150, l.161 (agent/rider-field) | CONTRACT 3: R2 | M12 (M12.17) |

### C weapons_builder (12)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O14 | One green rev for agent/weapons and agent/weapons-2 on T21 (2c7c1f7 was not listed while run-wall.test.ts was red on it): the 8 weapons, their forms, the 4 fusions | R l.7 | nothing (T21 landed) | plays |
| O15 | A `.real.test.ts` for each of the four new fusions: `real_ride.ts` reads `checkRows`, which holds no fusion's row | R l.8, l.52 | nothing (T21 landed) | none |
| O16 | STAND-IN of the rules: the rear hoof point is the rider's place | `src/sim/weapons/mutation.ts` l.10 (main); R l.53 | UNKNOWN: R l.53 names T21 LANDED and CONTRACT 3 for the five together | none |
| O17 | STAND-IN of the rules: the further damage a mutation's Shock and Rot marks add to a weapon's hit is not charged to the ledgers | `src/sim/weapons/mutation.ts` l.11 (main) | UNKNOWN: as the line above | none |
| O18 | STAND-IN of the rules: `mutation_cc_cap`'s push is held for each request, not as a sum over a second for each body | `src/sim/weapons/mutation.ts` l.12 (main) | UNKNOWN: as the line above | none |
| O19 | STAND-IN of the rules: terrain clips nothing (a mutation's reach) | `src/sim/weapons/mutation.ts` l.13 (main) | UNKNOWN: as the line above | none |
| O20 | STAND-IN of the rules: Halo is paid after the weapons' own kill heals of the tick | `src/sim/weapons/mutation.ts` l.13 (main) | UNKNOWN: as the line above | none |
| O21 | STAND-IN of the rules: the ledger of the combined per-kill weapon heals is kept in the Censer's own state; "a second such weapon needs it in the frame" | `src/sim/weapons/censer.ts` l.19 (main) | UNKNOWN: no report names it | none |
| O22 | `weaponFired` and its beats, `statusLaid`, `shockSpent`, `state.shapes`, `Enemy.shown`: written by no weapon file | R l.53 | CONTRACT 3: W3, V8, W4, W1, E14 | M10 |
| O23 | `plan_words.ts` (a stand-in for words of the plan) onto the data's views | R l.40, l.54 | the data: DV14 on main | none |
| O24 | A reader of the Freeze in `frame.ts` (`frostfire_maelstrom.ts` reads `status.frozenUntil` by name until then) | R l.40, l.55 | nothing (T21 landed) | none |
| O25 | Skipped by design, 1 test: "OWED: the real enemies note no departure yet ...", the arm for a tree whose enemies note no departure; on this tree they do (`enemiesNoteDepartures()` true) and the Pestilence test runs in its place | `tests/sim/weapons/blight_curse.real.test.ts` l.84 (main) | not owed: paid | none |

### C2 weapons_helper (2)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O26 | `weaponFired` is emitted by none of its weapon files | R l.65 | CONTRACT 3: W3 | M10 |
| O27 | Stormward's "snared spot": the foe that sprang the snare or the snare's own place (its pick stands in code) | R l.71 | the lead: a question with its pick | none |

### D enemies_builder (17)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O28 | The wiring of the hands into the module (the reader's switch in `bodies.ts`, a summon's no XP and no loot by `isSummon`): "after T21 LANDED" | R l.128; elites_builder.md l.56 | nothing (T21 landed) | plays |
| O29 | M9's mend of the regular Hook's tell hazard (the module's own six cards, the old code) | R l.36 | nothing (T21 landed) | M9 |
| O30 | The seven land twists (Briar Snags, Lingering Bile's other carriers, Sand Ridges, Shatter Shards, Cinder Fall, Fae Glamour, Geometric Formation) and the Cantor's cardinal ray: not built | R l.38, l.124 | UNKNOWN: the report names no wait; the Fae Glamour copy is E9, for CONTRACT 4 | M9, plays |
| O31 | The four inherited giant moves (Giant Hook, Cut-in, Shield Shove, Ram): "J's" | R l.37, l.130 | boss_builder | M9, plays |
| O32 | Walls that stop a shot or clip a blast, a lane, a strip, a pool | R l.22, l.125 | CONTRACT 3: S2 (`SolidClass` 'wall') | none |
| O33 | The pool: the way-out recheck at the lock; "A boss boundary cancels both"; "A regular reveal teaches one pool"; the land rule's other two carriers (Marsh Leech, Bloat Corpse) | R l.21 to l.24 | UNKNOWN: the report names no wait | none |
| O34 | The way-out rule ("safe gap", "open route", "visible free line"), the Charger's blind corner, the Crow Sweep's "safe crossing", the Summoner's "inner screen edge": not built | R l.125 to l.128 | UNKNOWN: the report names no wait | none |
| O35 | The tougher tier's health classes; the Plunderer's escape gates and the gold-runner event clock: not built | R l.127 | UNKNOWN: the report names no wait (the escape gate is S2 in ASKS) | plays |
| O36 | The Banner's group seeking, its octagon skin and refresh pulse: not built | R l.129 | UNKNOWN: the report names no wait | none |
| O37 | The Flier's orbit and the Burrower's 1.20 s travel cap: `flier_orbit_L` and `burrower_soil_travel_s` are in no setting; the Summoner's retreat distance | R l.42, l.97 to l.99, l.130 | the data: three settings asked 1:47 and 1:59 AM, not read (pipeline_builder.md l.82) | none |
| O38 | 267 stand-in names: what `standInTable()` reads off the cards until the data names each | R l.17; `src/sim/enemies/reads.ts` (agent/enemies) | the data: not laid (pipeline_builder.md l.82) | none |
| O39 | M9's plan side is a stand-in by the plan's mark terms until `attackCardLaysMark` is in the tree | R l.29 to l.31 | the data: DV15 on main | M9 |
| O40 | A view of their own for the hands' cards (not `views.enemyAttacks`, which the old reader takes whole) | R l.40 | the data: asked 1:47 AM | none |
| O41 | STAND-IN of the rules: the first lesson beat of a role is kept in the director's own bag | `src/sim/enemies/index.ts` l.130; `src/sim/director/index.ts` l.54 (main) | CONTRACT 3: G4 | none |
| O42 | STAND-IN of the rules: `SpawnRequest` holds no heading; the director writes a velocity on the spawn tick | `src/sim/enemies/index.ts` l.388; `src/sim/director/index.ts` l.506 (main) | CONTRACT 3: E1 | none |
| O43 | STAND-IN of the rules: the tick a ring landed and the bearing of its open gap are read from the director's bag | `src/sim/director/index.ts` l.76, l.484; `src/sim/enemies/index.ts` l.396 (main) | CONTRACT 3: no line of ASKS names it by these words: UNKNOWN which ask | none |
| O44 | STAND-IN of the rules: `SpawnRequest` holds no timers; a body's timers are handed back in its own bag | `src/sim/director/index.ts` l.624 (main) | CONTRACT 3: no line of ASKS names it by these words: UNKNOWN which ask | none |

### D2 elites_builder (7)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O45 | The veteran trims (no Level 6 trim is built) | R l.52 | the data: not named yet (pipeline_builder.md l.78) | none |
| O46 | Taking the table out of `reads.ts` | R l.53 | the data: DV15 on main | none |
| O47 | Children out of a rally and the child form, pools, slow patches, the Sand Ridge, Ashen Finality | R l.54, l.55 | CONTRACT 3: E2 (the child), H5 (the slow patch), H3 (a pool that lands again); H11 (Ashen Finality) is no cut | none |
| O48 | The Chime-Staff prop and the Fae Glamour copy | R l.55 | CONTRACT 4: E10 is no cut, E9 is for CONTRACT 4 (ASKS) | none |
| O49 | Clipping a lane or a shot at boundary walls (LR71) | R l.55 | CONTRACT 3: S2 | none |
| O50 | The EscapeGap; `Hand.died`; Belly Belch's one-beat harm; the links that break as a regular leaves the rally's zone | R l.51, l.56 | UNKNOWN: the report names no wait | none |
| O51 | The wiring of the elites | R l.56 | enemies_builder | plays |

### E cards_chests_builder (5)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O52 | Reliquary has no effect in play: 3 `it.todo`, one a weapon (Iron Snares, Rune Stones, Plague Mire) | R l.64; `tests/sim/cards/relics.test.ts` l.307 (agent/cards-chests) | weapons_builder (the 8 weapons on main) | none |
| O53 | A found weapon without a file is dealt and would throw at the pick | R l.70 | weapons_builder | plays |
| O54 | 40 skipped tests on its branch (8 of the fusions, 32 of the armoury) were never run; they start by themselves from the registry | R l.74 | weapons_builder | M1 |
| O55 | The loan (exact-rules, section E) has no ride of the real rules | R l.78 | nothing | none |
| O56 | The cards' call at a Clear | ASKS C1 | CONTRACT 3: C1 | none |

### F scene_builder (7)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O57 | The state of a body in the scene: its act and the tick it began (R7 of `kit/REQUESTS.md`) | R l.101 | CONTRACT 3: E15 | none |
| O58 | `setQuality` is called by nobody; `enter(pack)` is called by nobody | R l.102; sheets_builder.md l.66 | screens_app_builder (through CONTRACT 3) | none |
| O59 | A going elite and an elite's place keep the old facing rule | R l.103 | UNKNOWN: the report names no wait | none |
| O60 | t22 (the ring shown by `own.ringShown`), the form row `part` (B15), the SCENE 14 wiring edits | R l.104 | the lead: "on the lead's orders"; the row `part` lands with the cut of B15 | plays |
| O61 | `scene.propInView` and `scene.propOutOfView` for A009 to A028: the scene draws no such prop today | R l.106 | the lead: "no order of the lead's yet" | M10 |
| O62 | F1 of the map: a stand-in by code for every hazard form, weapon and fusion, pickup, mount, mutation stage; a test that every drawn id has a part | `work/PHASE-2-MAP.md` l.184 | CONTRACT 3: the forms (H1, H7, W1) | parts, plays |
| O63 | Skipped on main, 1 test: "finds every key the wired scene carries in the register", while `parts/PARTS.json` is not in the tree | `tests/scenes/level/parts.test.ts` l.56 (main) | the lead: PARTS 3 landing (batch 1) | parts |

### G screens_app_builder (11)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O64 | The road past Loadout, the five run screens' wiring, the save's three calls, the packs' door, the mapper's two asks: "after T21 LANDED, as ordered" | R l.50 | nothing (T21 landed) | plays, M11, M13 |
| O65 | The Settings have no binder: a row, a toggle, a slider, a stepper take the press and change nothing | R l.44 | nothing (T21 landed) | plays |
| O66 | remap_keys is not carried: its PlayStation caps hold two glyphs the plan's typeface lacks | R l.43 | UNKNOWN: "the composer's owner": who that is, UNKNOWN | M7 |
| O67 | No layout folder for fusion, land_rules, post_revive, revive_prompt (MEASURED on agent/screens e7b19fd: 42 of 47 screens have one; found_banner has) | `src/ui/layouts/` (agent/screens) | UNKNOWN: whether composed files exist to carry: UNKNOWN | plays, M7 |
| O68 | A list that scrolls sideways does not scroll (the World map's lands, the Store's stock) | R l.46 | nothing | plays |
| O69 | G2's asks 1, 2, 4 and the prober's (a `line` piece not drawn; a `free` box and a pill not sized to their words; no live open of a menu screen from outside; a `dim` with its own box laid over the whole window) | R l.47 | nothing | none |
| O70 | G2's ask 5, faults of two composed files (the refund's wallet above the dim; the Upgrades' "nothing to refund" line) | R l.48 | UNKNOWN: the composer's owner: UNKNOWN | none |
| O71 | M8 runs in the three reference windows only until the data names LR515 (g)'s numbers | R l.49 | the data: DV15 on main (it holds `promised_text_pt`, `promised_hit_side_pt`: pipeline_builder.md l.73) | M8 |
| O72 | Turn left and Turn right of the Loadout turn nothing: the preview is a stand-in plate | R l.45 | UNKNOWN: the report names no wait | none |
| O73 | No screen sends an `app.*` signal to the sound; the app does not make the engine (no tap, no cover, `audio_mute_background` not read); `src/app/core.ts` still counts with `src/sound/cues.ts` | core_math_builder.md l.176 to l.178 | nothing (T21 landed) | M10, M12 (M12.9) |
| O74 | Skipped in a sparse clone, 1 test: "every copy equals its source in research/round7/compose/layouts" | `tests/ui/carry.test.ts` l.34 (main) | not owed: the clone (`research/` not checked out) | none |

### G2 screens_helper_2 (6)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O75 | A still of a view after a press (`openLive`) | R l.32 | screens_app_builder (the road) | none |
| O76 | `turn_left`, `turn_right` on store, outfitter, stable: the art carried is one still | R l.79 to l.81 | UNKNOWN: the plan does not show the angles (SCREENS-menus.md l.369) | none |
| O77 | Boxes that follow a word's width stay the file's (the name pill, the BUY word and price, the wallet plate) | R l.237 | screens_app_builder (ask 2) | M7 |
| O78 | Stand-ins in the binders: a row's lock and a mount's land read from the catalogue's "Opened by" cell; the mutations' lines | R l.266, l.344 to l.356 | the data: DV14 on main (`dataTable`) | none |
| O79 | Six faults of composed files seen at 125% and 150% (ATTACK SPEED on the row's edge, a title's rule through its letters, plaques cut, a cream bar, pips not seen) | R l.151 to l.163 | UNKNOWN: the composer's owner: UNKNOWN | M7 |
| O80 | Every well, medallion and painting is a stand-in box or ring (`art/cache` is not in the repo) | R l.164 | not owed: a stand-in is the state this gate asks | none |

### G3 screens_helper_3 (8)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O81 | Six of ten teach_captions moments have no file carried (`teach_first_boss_alt`, `teach_first_chest_reveal`, `teach_second_hand`, the three other ride plates) | R l.122 | screens_app_builder (CARRY.json) | plays |
| O82 | The lessons on a live run: the plate laid over `level_up` and `chest`, and the marking in the save, are not wired | R l.126 | screens_app_builder (`src/app`) | plays, M11 |
| O83 | A keyboard on an iPad or a touch on the computer has no composed plate | R l.130 | UNKNOWN: the composer's owner: UNKNOWN | none |
| O84 | `Stats.firstSteerTick` (its PICK 10 goes then) | R l.132 | CONTRACT 3: G3 | none |
| O85 | A binder cannot reach a sibling moment's file (codex_achievements' sideways panel): pick, `BindContext` gives a sibling lookup | R l.134 | screens_app_builder | none |
| O86 | Codex details are composed for three Armoury entries and four Bestiary bodies only; `show` throws for an entry not met | R l.137 | UNKNOWN: the composer's owner: UNKNOWN | plays |
| O87 | `nameOf` does not know the land codes; a body's lore is literal text in the layouts (no text key) | R l.140, l.141 | UNKNOWN: whose `nameOf` is and whether the plan holds the keys: UNKNOWN | M7 |
| O88 | The storage banner on Main and the other-tab notice on Title have no composed moment | R l.144 | UNKNOWN: the composer's owner: UNKNOWN | M11 |

### H riders_builder (8)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O89 | The replays recorded again and LA1.1 ridden again on d3960359's data set. STATED by the lead, 2:08 AM MT: "a replay committed before it is refused until H's ride lands" | `work/PHASE-2-MAP.md` l.189 (H1) | nothing (T21 landed) | M4, M5 |
| O90 | `npm run bots` does not print the sound count; `bots/command.ts` does not call `readTargetsMore`; `bots/index.ts` and the README do not name the ride of the levels | R l.106, l.112 | nothing (T21 landed) | M10 |
| O91 | The line `levels` of package.json (on its branch the command is `node bots/levels.mjs`) | R l.110 | tools_builder (MEASURED: agent/gate's package.json holds `levels`) | plays |
| O92 | The kept-alive rider through the contract (a stand-in rides until then) | R l.114 | CONTRACT 3: R11 | M5 |
| O93 | 79 of 80 levels are `not built` in the ride of the levels: "the ride can only say so" | R l.115 | the lead: the landings of the modules (bosses, lords, enemies, weapons) | plays |
| O94 | RIDE T21 and addendum 007's rule 9 (the giant killed or not, the seconds shut in); which "six rides" rule 9 means is UNKNOWN to H | R l.117 | the lead: `RIDE T21 <rev>` | M4, M5 |
| O95 | 300 seeds; `--model-way` rows on real modules; the rider who skips the Revive; the frames half of determinism | R l.119 | UNKNOWN: "standing from before" | UNKNOWN |
| O96 | The riders' counts by row (phone, iPad) and an event level in the ride | `work/PHASE-2-MAP.md` l.190 (H2); tools_builder.md l.162 | UNKNOWN: no top block says whether the record carries `caps` | M6 |

### I capture_replay_builder (6)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O97 | 0 of 70 views of the judged list are set | R l.25, l.35 | the lead: the order sets `sample` and `game` after T21's ride; and question 1 below | judged |
| O98 | A set view breaks the build: `src/core/config.mjs` l.138 to l.142 holds a view's `level` as a path of the repo; its pick is one line of the file's owner | R l.40 | the lead: a question with its pick; the file's owner is not named | judged, M1 |
| O99 | The folder of the judged replays (its pick: a new top folder `judged/`), and the clips' lengths | R l.41, l.42 | the lead: questions with picks | judged |
| O100 | `judged/` is not read by M4's proof (`committedReplays` reads `replays/` alone) | R l.37 | nothing ("when the first replays are committed") | M4 |
| O101 | The film's row | R l.35 | the lead: the film addendum | judged |
| O102 | No test rides a level for the setter | R l.36 | nothing | none |

### J boss_builder (8)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O103 | J OVER (addendum 008) and J STEER: "the next revs" | R l.83 | nothing | plays |
| O104 | RINGSPOT e183bae is red on the bed alone | R l.82 | rider_field_builder (the camera read) and contract_builder (a line) | M1 |
| O105 | Skipped on main, 2 tests of the ring's slide in a fight: the switch `RING_SLIDES_OFF_PROPS` is off for t21 and on again with t22 (the lead's ruling, 12:56 AM MT) | `tests/sim/boss/ringspot.test.ts` l.110 to l.114, l.225, l.252 (main) | the lead: t22 | none |
| O106 | Rule 5 (the walled fields) and rule 7 on a walled field: the state holds no map wall | R l.74 to l.78 | CONTRACT 3: S2 | plays |
| O107 | Rule 8: the Runner's ring and a lord's ring are not built in `ringSpot` | R l.79 | UNKNOWN: the report names no wait | none |
| O108 | Rule 9's first three measures (the six rides; the locks with no spot free; the walled fields' cases) | R l.80 | riders_builder (RIDE T21) | none |
| O109 | J1 of the map: B4, the Marksman (M1 to M4), the Bombardier (Bo1 to Bo4), the giants of the Pack Flanker, the Heavy and the Charger (G2 to G4, the four inherited moves). MEASURED on agent/boss e4e80b6: `src/sim/boss/` holds `index.ts` and `kit.ts` alone, and no file there names the Marksman or the Bombardier | `work/PHASE-2-MAP.md` l.192 | UNKNOWN: no top block names it | plays, M9 |
| O110 | The Breakers of lands 2 to 8: unproved by any ride | `work/PHASE-2-MAP.md` l.76 | UNKNOWN: no top block names it | plays |

### J2 boss_roles_builder (12)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O111 | The standard as a body a weapon can hit (tests hand the role a stand-in body) | R l.123 | the data: a catalogue id and a size (the plan gives none: pipeline_builder.md l.84), and B15 | none |
| O112 | todo: guards inside the banner's radius take less damage | R l.129; `tests/sim/boss/warlord.test.ts` l.600 (agent/boss-2) | CONTRACT 3: E7 (`Enemy.takenMult`), and the data to name the radius | none |
| O113 | todo: a hasted guard moves one speed step faster | `tests/sim/boss/warlord.test.ts` l.601 | CONTRACT 3: E7 (the rally's link) | none |
| O114 | todo: guards hold their attacks in the Warlord's tells | `tests/sim/boss/warlord.test.ts` l.602 | CONTRACT 3: E7 (c) (`Enemy.holdAttackUntil`) | none |
| O115 | todo: the Warlord hangs back at Slow | `tests/sim/boss/warlord.test.ts` l.599 | the data: `warlord.keep_L` | none |
| O116 | todo: the Runner's burst to Sprint; R l.133 | `tests/sim/boss/runner.test.ts` l.581 | the data: `runner.burst_s` (named in DV15: pipeline_builder.md l.71; DV15 on main) | none |
| O117 | todo: two Pack Flankers let loose at the rider's flanks | `tests/sim/boss/runner.test.ts` l.582 | the data: `runner.helpers_at_s` (DV15 on main) | none |
| O118 | todo: the gate unbars and the Runner that got away is taken out, the ring paid | `tests/sim/boss/runner.test.ts` l.696 | CONTRACT 3: B5, B6 | plays |
| O119 | todo: the Runner steers round a solid block to the gate | `tests/sim/boss/runner.test.ts` l.697 | CONTRACT 3: S1 (`field.raise`, `solidsOf`) | none |
| O120 | todo: any number of caltrop patches is one Graze at most once a second | `tests/sim/boss/runner.test.ts` l.859 | CONTRACT 3: H3 (b) (`Hazard.again`, the group's clock); and the plan's line holds no numeral for the data (pipeline_builder.md l.79) | none |
| O121 | The picture of the trail, the standard's bar and the block's crash | R l.131 | scene_builder | none |
| O122 | The signatures of lands 2 to 8 (SIGNATURES r1 holds the three land-card signatures of LA1); J3 of the map | R l.5; `work/PHASE-2-MAP.md` l.194 | UNKNOWN: no top block names it | plays |

### L1 lords_builder (6)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O123 | J's `wayOut` and B's shove (addendum 008, rule 3) not yet read against the lords | R l.16 | nothing (T21 landed) | none |
| O124 | The ring-lock measure of addendum 007, rule 8: "owed in one line after T21 LANDED" | R l.93 | nothing (T21 landed) | none |
| O125 | D7's rotation is written and not proven; D7 by the wall ("legal interior point") | R l.82 to l.85 | nothing | none |
| O126 | D3's thin neutral trail and D7's pivot | R l.86 | CONTRACT 3: H7 (a mark of kind none), V3 (`bossBeat`) | none |
| O127 | D4 "clipped at the arena rim": the disk is a whole circle | R l.88 | CONTRACT 3: "the contract has no clipped shape"; no line of ASKS names a clipped shape (MEASURED by search) | none |
| O128 | `lord_hit_land_mult` of land 1 is in no file of `src/data`: Vane's strikes take the factor 1 | R l.90 | the data: a view by all eight lands, not laid (pipeline_builder.md l.83) | none |

### L2 sample_mapper (5)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O129 | The lords of lands 6, 7 and 8 | R l.82 | nothing | plays |
| O130 | The events of the rim: the rules move `ring.r`, nothing tells the screen | R l.79 | CONTRACT 3: B13, V9 | none |
| O131 | F1, F6, F7 are sectors and F4, F5 capsules: a beam's or a ridge's end is round | R l.80 | CONTRACT 3: H1 (`box`) | none |
| O132 | The soft shove of the lord's body | R l.81 | the lead: "built by others with t22" | none |
| O133 | F3 has no end for a rider who stays outside: "a cap is the plan's to name" | R l.90 | the lead: a question with its pick | none |

### DATA pipeline_builder (10)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O134 | DV15 is not on main: MEASURED on d3960359, `src/data/tables.json` is not in the tree | R l.5; pick of the lead's batch | the lead: landing | M12 (M12.5), M9, M8, M11 |
| O135 | The measures of a form beyond the common ones: D's 267 names and three settings, the boss roles' 12 kit-card measure names, the lords' A and B lists | R l.77, l.82 | nothing | none |
| O136 | The elites' veteran trims named apart; a second class in the elites' view | R l.78 | nothing | none |
| O137 | A view `runnerLand(land)` | R l.79 | nothing | none |
| O138 | A name for "at most once a second": the plan's line holds no numeral | R l.79 | UNKNOWN: the plan | none |
| O139 | The screens helper's parsed locks, mount land, value kind, charge setting; the lesson-showing rules | R l.80 | nothing | none |
| O140 | The events of the 129 loose cues | R l.81 | CONTRACT 3: the events' names | M10 |
| O141 | A view of `lord_hit_land_mult` by all eight lands | R l.83 | nothing | none |
| O142 | The Warchief's standard as a target: the plan gives it no size | R l.84 | UNKNOWN: the plan | none |
| O143 | The plan gives the knight and a weapon's effect no id, so nothing is added for the parts | R l.85 | UNKNOWN: the plan | parts |

### S1 core_math_builder (4)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O144 | Nothing calls `stop(cue)`: what ends each of the 83 loops | R l.35 | CONTRACT 3: V6 to V9 and the rows' own words | M10 |
| O145 | The 121 `bossBeat` cues and the 620 `attackBeat` cues are keyed by words of the plan; 353 of 1,356 cues can fire by the rules of today | R l.24, l.179 | CONTRACT 3: V3, V6 | M10 |
| O146 | The count of cues over the rides of the 80 levels | R l.26 | riders_builder (`npm run levels`) | M10 |
| O147 | The loop points and "only the playing music track is held decoded" | R l.36 | not owed: they wait for sound files, and no file is made in this phase (ElevenLabs 0) | none |

### T1 tools_builder (6)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O148 | The Phase 2 gate is not on main: MEASURED on d3960359, `tools/gate.mjs` holds PHASES 0 and 1; agent/gate 16a06c6 holds 0, 1, 2 | `tools/gate.mjs` l.34 (main), l.44 (agent/gate) | the lead: landing | M15 |
| O149 | The package.json line `marks` | R l.120 | the lead: not its file | none |
| O150 | MARKS: no signature is checked; a shipped file outside `public/assets/` is not held by rule 3; a block in a JPEG or WebP file is not read | R l.33 to l.36, l.120 | nothing | none |
| O151 | MARKS: no sound file's own mark is read | R l.35 | not owed: no sound file in this phase | none |
| O152 | The helper commands `audiomap`, `cut`, `mix`: MEASURED, in no package.json of main or agent/gate | `work/PHASE-2-MAP.md` l.39, l.293 | the lead: the map's question 4 (my pick: the film's phase) | none |
| O153 | Skipped in a sparse clone, 1 test: "reads the cut of the repo's own kit pieces" | `tests/tools/review.test.ts` l.47 (main) | not owed: the clone (`references/kit/parts/` not checked out) | none |

### V1 scaffold_builder (8)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O154 | The wiring into `src/app/store.ts` (the three calls, mailed 12:50 AM MT) | R l.104 | screens_app_builder | M11 |
| O155 | `readSaveRules()` throws on main until the schema settings land; the upgrades' ids are checked for form only | R l.105, l.109 | the data: DV14 on main | M11 |
| O156 | The screens and banners of saving (Resume panel, cannot-save banner, Import, Delete) | R l.103 | screens_helper_3 and screens_app_builder | M11 |
| O157 | H6 in full: the writer's claim shared between tabs, Take over, the other tabs read-only | R l.99 | nothing | M11 |
| O158 | H4's re-placement at the edge on resume | R l.101 | CONTRACT 4: R9 is for CONTRACT 4 (ASKS) | M11 |
| O159 | The save's half of `extra_try_used`: "a test `M12.17:` follows the field" | R l.111 | rider_field_builder (and R2) | M12 (M12.17) |
| O160 | The lost graphics context survived, in `src/core/` with the packs owner | R l.114 | nothing (T21 landed) | M12 (M12.7) |
| O161 | `visibilitychange` in a real browser | R l.115 | UNKNOWN: its section 2 not read here | M12 (M12.12) |

### K1 sandbox_prober (4)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O162 | M12.5 is red on its branch | R l.33 | the data: DV15 on main | M12 (M12.5), M13 |
| O163 | The store build's reading of the made file of wordings (no store build exists) | R l.33 | screens_app_builder | M12 (M12.16) |
| O164 | Whether the store build's wordings go into `src/data` instead of a made file | R l.22 | the lead: a question with its pick | M12 (M12.16) |
| O165 | The iPhone's extra line of the Save status row: a PROPOSAL with no key in the plan | R l.34 | Brandon: a proposal of the plan | none |

### R1 phase1_mapper (4)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O166 | PARTS 3 is not on main: MEASURED on d3960359, no `parts/`, no script `parts` | R l.3 (agent/parts c243579) | the lead: landing (batch 1) | M2, parts |
| O167 | FIRST-RUN: `boss_warning`, `evolution` and the eight screens G names as not on the road are UNKNOWN | R l.44 | screens_app_builder (the road wired) and capture_replay_builder (a ride) | none |
| O168 | The register reads the statuses and pickups from `src/data/plan-tables/`, and its `attack` kind (87) from the catalogue; DV15 brings 156 attack cards | R l.46 | the data: DV15 on main | parts |
| O169 | 2,310 parts, every one in the state `stand-in` | `parts/PARTS.json` (agent/parts) | not owed: the state this gate asks (`kit/07` l.71) | none |

### Q bodies_builder (6)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O170 | The Hook in the real level: the scene's item carries no attack state | R l.36, l.63 | CONTRACT 3: E15 (R7) | none |
| O171 | The proof from the replay file (`npm run view -- --replay` stands on agent/capture) | R l.35, l.63 | capture_replay_builder (landing) | none |
| O172 | `installBodies()` is called by no file of the game, and no file enters `common` beside `la1` | R l.65 | the lead: "asked of the lead" | none |
| O173 | The 18 values of `plan-lines.json` have no name in `src/data` | R l.66 | the lead: "asked of the lead" | none |
| O174 | The plan's line on gaps narrower than two pixels (`derive.py`); the keys' faults of RECIPE.md; the Gargoyle Hound and the elite rim (P8) | R l.64, l.67, l.68 | nothing | none |
| O175 | No picture got a number: the comparison sets do not exist | R l.38 | UNKNOWN: who makes the sets: UNKNOWN | none |

### Q floors_builder (5)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O176 | No one imports `src/world/floors/`: the game shows no painted floor | R l.44 | the lead: "asked for kit/REQUESTS.md" | none |
| O177 | `sink.quality` is not in the contract | R l.46 | CONTRACT 3: no line of ASKS names it (MEASURED by search): the scene's `setQuality` is G's to call | none |
| O178 | The props (crate, food barrel): not begun; the faults of its RECIPE.md | R l.48, l.49 | nothing | none |
| O179 | The proof sheet of FLOOR REF is 11 MB as PNG and 3.3 MB as JPEG, over the 3 MB line | R l.47 | the lead: a question with its pick | none |
| O180 | Whether generated pictures may ship in the game that is sold | R l.51 | Brandon: "until Brandon names the account's plan" | none |

### Q sheets_builder (4)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O181 | Nothing in the app or the capture calls `enter(<land>)`: the built game shows stand-ins | R l.66 | screens_app_builder | none |
| O182 | The floor in the pack (order 2) | R l.11 | floors_builder (FLOOR) | none |
| O183 | The flash: `lay` does not pass the sink's 11th word `add` | R l.68 | CONTRACT 3: no line of ASKS names it (MEASURED by search) | none |
| O184 | Load time on a phone or with a graphics card | R l.8, l.69 | Brandon: a real device: the cloud machines draw in software | none |

### the lead (2)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O185 | The judged list under `## Judged list` of `kit/PROGRESS.md` | `work/PHASE-2-MAP.md` l.45 | capture_replay_builder (the views set) | judged |
| O186 | The live address | `work/PHASE-2-MAP.md` l.43 | Brandon: STATED (`kit/PROGRESS.md`, Status): the question is logged under rule 22 | plays |

### no owner named (3)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O187 | M9 over the 72 boss cards, the 28 kit cards and the 55 lords' cards: D's test plays 24 cards, the elites' tests 32; no top block of J, J2, L1 or L2 names a test of a ground mark | enemies_builder.md l.25 to l.38 | UNKNOWN: which owner writes it: UNKNOWN | M9 |
| O188 | `python3 -m dk.tests.check_text_real`, the plan's check of record for M7, runs in a folder no agent may check out whole | `work/PHASE-2-MAP.md` l.298 | the lead: the map's question 8 | M7 |
| O189 | 16 screens have no binder file by their name on agent/screens e7b19fd (MEASURED): banish_confirm, controller_lost, defeat, end_run_confirm, found_banner, fusion, land_rules, leave_prompt, main_menu, post_revive, remap_keys, restart_confirm, revive_prompt, settings, title, victory. Whether each needs one: UNKNOWN | `src/ui/binders/` (agent/screens) | UNKNOWN: G, G2 or G3: UNKNOWN | plays |
## 4. The four sources, each as a list

### 4.1 Tests skipped or todo

MEASURED at 2:27 AM MT by `npx vitest run --reporter=json` on `agent/parts` `c243579` (main `d3960359` and the register) in my sparse clone: 189 files, 2,663 tests, 2,629 passed, 0 failed, 34 skipped, 0 todo. The 34 by name:

| Count | Tests | File | Why skipped | Row |
|---|---|---|---|---|
| 28 | In each of seven suites of the bed (the two of `run-away.test.ts`, `run-every-tick`, `run-purchases`, `run-wall`, `run-wide-block`, `run-wide`): "under the other order of module construction it gives the same hash, stepped by turns with another run on the same modules"; and under "a save at a checkpoint, written as text, read back and resumed by resumeSim, ends equal": "the run kept a save at the checkpoints before its end, each the state of a checkpoint of the file", "from the checkpoint in the middle of the run", "from the checkpoint nearest the middle that holds an open hand, chest or prompt, when the run had one" | `tests/sim/integration/suite.ts` l.68, l.86 | By design: `suite.more` is true for `run-scripted.test.ts` alone (l.6), where the four run | O3 |
| 1 | "addendum 005, rule 7: the giant cries, and every cry that strikes with room under the cap brings helpers in", for the rider who steers straight away | `tests/sim/integration/fight.ts` l.42 | By design: `rally` is false for that rider | O4 |
| 2 | "in the fight: the ring locks at the spot, the knight and the props stay where they are, the boss enters inside the wall boss_entry_min_L or more from the knight on its marker's side"; "the props it slides off are the field's own of the place where the field gives them ..." | `tests/sim/boss/ringspot.test.ts` l.225, l.252 | The switch `RING_SLIDES_OFF_PROPS` is off for t21 and on again with t22 (the lead's ruling of 12:56 AM MT, l.110) | O105 |
| 1 | "OWED: the real enemies note no departure yet, so Pestilence reads no death in the real loop and bursts into nothing" | `tests/sim/weapons/blight_curse.real.test.ts` l.84 | Paid: the enemies note departures on this tree, so the other arm (l.75) runs | O25 |
| 1 | "reads the cut of the repo's own kit pieces" | `tests/tools/review.test.ts` l.47 | The clone: `references/kit/parts/` is not checked out here | O153 |
| 1 | "every copy equals its source in research/round7/compose/layouts" | `tests/ui/carry.test.ts` l.34 | The clone: `research/` is not checked out here | O74 |

Main's own 34 (the lead's measure, STATED in its mail of 2:08 AM MT) I did not run. STATED by the code: on main `tests/scenes/level/parts.test.ts` l.56, "finds every key the wired scene carries in the register", is skipped while `parts/PARTS.json` is not in the tree (O63); here it runs and passes. So main's 34 are these 34 less one and that one more; which one of mine runs in the lead's clone is UNKNOWN.

On the owners' branches (MEASURED by `git grep` for `.todo(` and `.skip(` under `tests/` and `bots/` of each branch of section 5): `agent/boss-2` 9 `it.todo` (Warlord 4, Runner 5: O112 O113 O114 O115 O116 O117 O118 O119 O120); `agent/cards-chests` 1 line that makes 3 `it.todo` (O52) and 40 skipped STATED by its report (O54); `agent/rider-field` 9 `it.skip` (O11 O12 O13); no other branch holds one.

### 4.2 The stand-ins of the rules that name themselves

MEASURED on `d3960359` by a search of `src/sim/`, `src/app/` and `bots/` for the word: O16 O17 O18 O19 O20 O21 O41 O42 O43 O44 (10 rows: `mutation.ts` 5, `censer.ts` 1, the director and the enemies 4). The app's own `app.xp` (`src/app/standins/modules.ts` l.1) is laid only while the registry's enemies are the stub (`xpIsStandIn`, l.13), and `src/sim/index.ts` l.8 gives the real ones: no row. `src/sim/contract/types.ts` l.529 names "the older stand-in `own.raw`" as a reading the rider falls back to: whose it is to end is UNKNOWN, no row.

Named by their owners on branches, not on main: O23 O24 O38 O39 O78 O92 O111 O128 O168.

### 4.3 The gaps of `work/PHASE-2-MAP.md` still open on main

MEASURED on `d3960359` by `git ls-tree` and `git show`, beside the newest branch that holds the thing (section 5). "Not landed" waits on the lead; what is not built at all has its row.

| Gate line | Main d3960359 holds | Built on a branch, not landed | Not built anywhere I read |
|---|---|---|---|
| M2, parts | no `parts/`, no script `parts` | `agent/parts` c243579: 2,310 parts, 25 kinds; the gate's check on `agent/gate` | the knight and a weapon's effect have no id in the plan (O143) |
| M4, M5 | `replays/` 4 files, made before t21: refused (STATED by the lead) | | H's ride on the new data set (O89) |
| M6 | UNKNOWN | UNKNOWN (O96) | |
| M7, M8 | `tests/app/card-fit.test.ts` alone | `agent/screens` e7b19fd: `tests/ui/fit.test.ts`, `fit-measure.test.ts` (G1, second rev: "M7 and M8 with no leave") | remap_keys; four run screens with no layout folder; M8 on the fourth window |
| M9 | no test | `agent/enemies` 5d8aa35: `tests/sim/enemies/m9.test.ts`, 24 cards (14 with a mark, 10 without, STATED) | the boss, kit and lords' cards (O187); the seven land twists; the four giant moves |
| M10 | `src/sound/cues.ts` alone | `agent/sound` 7a21e76: 13 files of `src/sound/`; 353 of 1,356 cues can fire (STATED) | the triggers of the rest (CONTRACT 3) |
| M11 | no `src/app/save/` | `agent/saves` b8e2ce3 | the wiring, the save screens, H6 in full |
| M12 | no `src/app/doorways/` | `agent/packs` 50253ca (M12.5 red there until DV15) | the state of each of the 17 lines since the gate's run of 1:10 AM MT: UNKNOWN |
| M13 | no `src/packs/`, no script `packs` | `agent/packs` (the 29 tests by name, STATED); the script on `agent/gate` | |
| M15 | `tools/gate.mjs` PHASES 0, 1 | `agent/gate` 16a06c6: PHASES 0, 1, 2 | |
| plays | `BossKind` is giant or breaker; 4 files of `src/sim/enemies/`; 19 of `src/sim/weapons/`; 22 names under `src/ui/layouts/`; 1 of 80 levels built (STATED by H) | `agent/boss-2`: Skylord, Warlord, Runner and their LA1 signatures; `agent/lords`: Vane, the Warden, the Baron, the Pharaoh; `agent/lords-2`: the Winter Sovereign; `agent/enemies`: 22 files (nine hands, the event, the elites); `agent/weapons`: 32 files; `agent/screens`: 42 of 47 screens with a layout folder | Marksman, Bombardier, B4, the giants G2 to G4; the lords of lands 6 to 8; the signatures of lands 2 to 8; fusion, land_rules, post_revive, revive_prompt, remap_keys; the live address |
| judged | `## Judged list` reads "none" (my map, l.45; not read again) | `agent/capture` 5964bfe: the setter and the printed table | 0 of 70 views set |

### 4.4 CONTRACT 3 rows that no ask of the list carries

MEASURED by a search of `work/CONTRACT-3-ASKS.md` rev 18 for the row's own words: O6 O43 O44 O127 O177 O183. I ask each owner whether it is an ask (after this rev; an ask that comes after the cut is for CONTRACT 4).

## 5. What was read

The newest pushed report of each agent, found over every branch of origin by the commit that last touched the file (fetched 2:16 AM MT). "Holds T21": MEASURED, `git merge-base --is-ancestor d3960359 origin/<branch>`.

| Report | Branch | Head read | Holds T21 | The block read (lines) |
|---|---|---|---|---|
| `work/reports/bodies_builder.md` | `agent/world-bodies` | `6432500` | no | l.3 to l.69 |
| `work/reports/boss_builder.md` | `agent/boss` | `e4e80b6` | yes | l.3 to l.84 |
| `work/reports/boss_roles_builder.md` | `agent/boss-2` | `ce2124a` | no | l.5 to l.171 |
| `work/reports/capture_replay_builder.md` | `agent/capture` | `5964bfe` | yes | l.3 to l.43 |
| `work/reports/cards_chests_builder.md` | `agent/cards-chests` | `2d9ecb2` | no | l.5 to l.105 |
| `work/reports/core_math_builder.md` | `agent/sound` | `7a21e76` | yes | l.3 to l.86, l.87 to l.180 |
| `work/reports/elites_builder.md` | `agent/elites` | `c288a2a` | yes | l.5 to l.63 |
| `work/reports/enemies_builder.md` | `agent/enemies` | `5d8aa35` | yes | l.3 to l.43, l.44 to l.153 |
| `work/reports/floors_builder.md` | `agent/world-floors` | `089329e` | yes | l.5 to l.63 |
| `work/reports/lords_builder.md` | `agent/lords` | `8bffc41` | yes | l.6 to l.17, l.18 to l.94 |
| `work/reports/phase1_mapper.md` | `agent/parts` | `c243579` | yes | l.3 to l.47 |
| `work/reports/pipeline_builder.md` | `agent/data-views` | `c334e97` | no | l.5 to l.87 |
| `work/reports/rider_field_builder.md` | `agent/rider-field` | `8d5ff3a` | yes | l.5 to l.60 |
| `work/reports/riders_builder.md` | `agent/riders` | `9ab17bc` | yes | l.6 to l.133 |
| `work/reports/sample_mapper.md` | `agent/lords-2` | `dffc23c` | yes | l.6 to l.91 |
| `work/reports/sandbox_prober.md` | `agent/packs` | `50253ca` | yes | l.5 to l.36 |
| `work/reports/scaffold_builder.md` | `agent/saves` | `b8e2ce3` | no | l.3 to l.139 |
| `work/reports/scene_builder.md` | `agent/scene` | `1af14e7` | yes | l.6 to l.108 |
| `work/reports/screens_app_builder.md` | `agent/screens` | `e7b19fd` | no | l.5 to l.51 |
| `work/reports/screens_helper_2.md` | `agent/screens-2` | `95db97d` | yes | l.7 to l.169 |
| `work/reports/screens_helper_3.md` | `agent/screens` | `e7b19fd` | no | l.5 to l.146 |
| `work/reports/sheets_builder.md` | `agent/world-sheets` | `4244efc` | yes | l.3 to l.13, l.14 to l.71 |
| `work/reports/tools_builder.md` | `agent/gate` | `16a06c6` | yes | l.3 to l.38, l.39 to l.72, l.73 to l.123 |
| `work/reports/weapons_builder.md` | `agent/weapons` | `4459056` | no | l.5 to l.11, l.12 to l.56 |
| `work/reports/weapons_helper.md` | `agent/weapons-2` | `97ddf21` | no | l.5 to l.72 |

Where the top block is a note of a merge or holds no list of what is not done, the next block that holds one was read too (two or three blocks for `core_math_builder`, `enemies_builder`, `lords_builder`, `sheets_builder`, `tools_builder`, `weapons_builder`). `contract_builder` has no file under `work/reports/` on any branch (MEASURED).

## 6. What I did not do

- I read the top block of each report, not the older blocks: a thing an owner listed as not done in an older block and did not repeat is not here.
- I did not run the Phase 2 gate (`agent/gate`, 23 minutes in its owner's run): the gate lines of the rows are read from `kit/07-QUALITY-BAR.md` and the gate's printed lines in `work/reports/tools_builder.md` l.153 to l.179, not from a run on `d3960359`.
- I did not run main's own tree: the skipped tests are those of `agent/parts` c243579.
- The stand-ins of the pictures (the scene's and the screens' boxes) are the register's lines, not rows here.
