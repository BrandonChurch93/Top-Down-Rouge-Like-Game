# OWED: what every owner says is not done or stands in

State: OWED rev 5, written Dec 3, 2026, 5:26 AM MT by the mapper (`/root/phase1_mapper`), kept as `work/CONTRACT-3-ASKS.md` is: on `agent/phase2-map`, newest state in place, made again at each landing. It holds main `4d7e88cd` (T26 LANDED, pushed 4:46 AM MT: CONTRACT 3 83b27c6f, DV16 d79eb59 and thirteen more revs, each its own merge; T23 before it, main 1f6cef35: STATED by the lead's mails of 3:45 and 4:49 AM MT; the ancestry of each rev named in a row is MEASURED by `git merge-base --is-ancestor <rev> origin/main`). Rev 5 is made on the same main as rev 4 (no landing since): it places the lead's answers of 5:17 AM MT (the reader of the hazards' words, the composer's owner, M9 over the boss, kit and lords' cards), the owners' answers to the questions of 2.7 (mailed by me at 5:19 to 5:21 AM MT by the lead's order, one mail an owner, each with my pick) and the rows of BUILD-24 (the manager, 5:10 AM MT, as the lead's mail gives it). Sections 2.2, 2.5, 2.6, 4 and 5 stand as rev 4 wrote them but for the rows' ids. Rev 4 was `2de657e8`; rev 3 was `dd31931`, mended by `6007b94` (five rows put under the right painter: O253, O259 to O262), on fa0ae7a1; rev 2 was `127fd5b`; rev 1 was `fdd256e`.

Labels: MEASURED (I ran it or read the tree), STATED (a file or a mail says it; the file and line stand in the row), UNKNOWN. A row's words are its owner's, STATED by the file and line of the row, unless the row says MEASURED. A commit's subject is STATED: I read the subject, not the code. No row was placed by a guess: a wait or a gate line I could not read off a file or a mail is UNKNOWN; the one placing that is a pick of mine says PICK (O132).

How to read a row:

- Id: a row keeps its id from rev to rev. A closed row is in section 3.1 and counted nowhere else. `*` after an id: the row changed in this rev. **new**: the row is new in this rev.
- File and line: `R` is the owner's own report, `work/reports/<agent>.md`. With (r4) the line is of the head read for rev 4 (section 5); an answer is named by its sender and its time; with (r3), of rev 3's; with (r2), of rev 2's; without, of rev 1's. A path with (main) is on `4d7e88cd`. README is `src/sim/contract/README.md` on main. A mail is named by its sender and its time; where I did not read the clock at its arrival, "received between X and Y".
- Waits on: CONTRACT 3 (none in this rev: the cut is on main, and each row that waited for it is placed with whoever fills the word, section 2.5), CONTRACT 4 (`work/CONTRACT-3-ASKS.md`, rev 23, section 7.1), the data (a thing the data agent has not laid), another owner by name, the lead (a landing, a trial, an order, a question with its pick), Brandon, nothing (the owner's next work), UNKNOWN, or not owed (a thing skipped or standing in by design or by its owner's word, listed because the order asks for every one).
- Gate line: the measure that is red or not built without it (M1 to M13, M15), `plays` (the blockout plays), `parts` (every part registered), `judged` (the judged list). `none`: a rule's detail or a picture that no line of the Phase 2 gate reads (`kit/07-QUALITY-BAR.md` l.33 to l.47, l.71).

## 1. Counts (MEASURED by the script that wrote this file, over the open rows of section 3)

265 open rows (307 ids in all; 1 closed in this rev, 41 before it; 10 new; 30 moved to another wait). By what it waits on: CONTRACT 3 0, CONTRACT 4 7, the data 2, another owner 67, the lead 46, Brandon 7, nothing 112, UNKNOWN 4, not owed 20.

Rev 4 held 256 open rows: CONTRACT 3 0, CONTRACT 4 7, the data 2, another owner 60, the lead 40, Brandon 6, nothing 94, UNKNOWN 29, not owed 18. Rev 3 held 248 open rows: CONTRACT 3 32, CONTRACT 4 5, the data 11, another owner 45, the lead 50, Brandon 6, nothing 54, UNKNOWN 30, not owed 15. Rev 2 held 238; rev 1, 189.

| Owner | Rows | CONTRACT 3 | CONTRACT 4 | the data | another owner | the lead | Brandon | nothing | UNKNOWN | not owed |
|---|---|---|---|---|---|---|---|---|---|---|
| A contract_builder | 5 |  | 1 |  | 2 |  |  |  |  | 2 |
| B rider_field_builder | 10 |  |  |  | 1 | 3 |  | 6 |  |  |
| C weapons_builder | 13 |  |  |  | 1 | 6 |  | 4 |  | 2 |
| C2 weapons_helper | 2 |  |  |  |  | 1 |  | 1 |  |  |
| D enemies_builder | 21 |  | 2 | 1 | 1 |  |  | 16 |  | 1 |
| D2 elites_builder | 10 |  | 1 |  | 2 | 1 |  | 6 |  |  |
| E cards_chests_builder | 7 |  |  |  | 5 |  |  | 1 | 1 |  |
| F scene_builder | 21 |  | 1 |  | 8 | 1 |  | 11 |  |  |
| G screens_app_builder | 17 |  |  |  | 1 | 1 |  | 13 |  | 2 |
| G2 screens_helper_2 | 13 |  |  |  | 3 |  |  | 9 |  | 1 |
| G3 screens_helper_3 | 8 |  |  |  | 6 | 2 |  |  |  |  |
| H riders_builder | 9 |  |  |  |  | 5 |  | 4 |  |  |
| I capture_replay_builder | 4 |  |  |  | 1 | 2 |  |  |  | 1 |
| J boss_builder | 10 |  |  |  | 4 | 1 |  | 4 |  | 1 |
| J2 boss_roles_builder | 15 |  | 1 |  | 7 | 1 |  | 5 |  | 1 |
| L1 lords_builder | 5 |  |  |  |  | 1 |  | 3 |  | 1 |
| L2 sample_mapper | 9 |  |  |  | 2 | 3 |  | 4 |  |  |
| DATA pipeline_builder | 13 |  |  | 1 | 1 | 3 |  | 5 | 1 | 2 |
| S1 core_math_builder | 6 |  |  |  | 1 | 3 |  | 1 |  | 1 |
| T1 tools_builder | 7 |  |  |  |  | 3 |  | 1 |  | 3 |
| V1 scaffold_builder | 15 |  | 1 |  | 5 | 2 |  | 7 |  |  |
| K1 sandbox_prober | 4 |  |  |  | 1 | 1 | 1 | 1 |  |  |
| R1 phase1_mapper | 3 |  |  |  | 1 |  |  |  |  | 2 |
| Q bodies_builder | 8 |  |  |  | 3 |  | 1 | 3 | 1 |  |
| Q floors_builder | 9 |  |  |  | 3 | 2 | 2 | 2 |  |  |
| Q sheets_builder | 7 |  |  |  | 2 | 2 | 1 | 1 | 1 |  |
| the lead | 3 |  |  |  | 1 |  | 2 |  |  |  |
| no owner named | 1 |  |  |  |  |  |  | 1 |  |  |
| Q effects_painter | 3 |  |  |  | 2 |  |  | 1 |  |  |
| Q kit_builder | 4 |  |  |  | 1 | 2 |  | 1 |  |  |
| Q marks_painter | 3 |  |  |  | 2 |  |  | 1 |  |  |
| all | 265 | 0 | 7 | 2 | 67 | 46 | 7 | 112 | 4 | 20 |

By the gate line it blocks (a row may block more than one; rows not owed are left out):

| Gate line | Rows | Of them wait on nothing | Wait on the lead | The rows |
|---|---|---|---|---|
| M1 | 2 | 0 | 1 | O54 O98 |
| M2 | 0 | 0 | 0 |  |
| M4 | 3 | 1 | 2 | O89 O94 O95 |
| M5 | 4 | 2 | 2 | O89 O92 O94 O95 |
| M6 | 1 | 0 | 1 | O96 |
| M7 | 9 | 5 | 3 | O66 O67 O77 O79 O87 O188 O206 O291 O292 |
| M8 | 1 | 1 | 0 | O71 |
| M9 | 9 | 6 | 2 | O30 O31 O39 O109 O187 O213 O298 O299 O300 |
| M10 | 15 | 8 | 4 | O22 O26 O73 O90 O140 O144 O145 O146 O198 O201 O202 O217 O219 O296 O306 |
| M11 | 10 | 5 | 1 | O64 O82 O88 O154 O155 O156 O157 O158 O208 O286 |
| M12 | 8 | 5 | 1 | O10 O73 O159 O160 O161 O163 O164 O269 |
| M13 | 4 | 4 | 0 | O64 O206 O269 O285 |
| M15 | 1 | 1 | 0 | O221 |
| plays | 42 | 24 | 7 | O2 O8 O9 O14 O28 O30 O31 O35 O51 O53 O60 O62 O64 O65 O67 O68 O81 O82 O86 O93 O106 O109 O110 O118 O122 O186 O211 O213 O242 O243 O251 O252 O255 O256 O265 O268 O270 O274 O275 O287 O294 O307 |
| parts | 1 | 1 | 0 | O62 |
| judged | 4 | 0 | 2 | O97 O98 O101 O185 |
| none | 141 | 55 | 26 | (not listed) |
| UNKNOWN | 6 | 2 | 0 | O195 O301 O302 O303 O304 O305 |

M2 has no open row but the parts': the register and its check are on main. M3 has no row: no owner names a thing owed to it, and I did not run `npm run data`.

## 2. The next work

### 2.1 The owners': the rows that wait on nothing

- B rider_field_builder (6): O8 Two solids that touch make a corner the t21 hold does not close (0.00005 L inside): "it goes with B1", on walled maps; O9 B1 of the map: the pickups beyond the six, the mounts' differences, the fields of lands 2 to 8; O10 One rise routine that takes its source, with `extra_try_used` in the run's state; O12 skip: a gem, a coin and a pickup dropped on a solid laid for a time are laid free of it; O255 B1, next in its own order: the field's free places and breakables inside the walls; the Bridge's solids near the rails; ...; O268 * CONTRACT 3: nothing under `src/sim/rider` reads `Hazard.effect`, `again` or `group` (MEASURED by D2 on trial/t24, ...
- C weapons_builder (4): O14 WEAPONS 4 on main 4d7e88cd: one whole npm test, mailed when green (the lead, 4:49 AM MT). WEAPONS 49bd35d9 was not ...; O19 STAND-IN of the rules: terrain clips nothing (a mutation's reach); O22 `weaponFired` and its beats, `statusLaid`, `shockSpent`, `state.shapes`, `Enemy.shown`: written by no weapon file; O191 `real_ride.ts` reads `own['marks']` of the ridden weapon as the Blight Curse's list of bodies; The Wild Hunt keeps its ...
- C2 weapons_helper (1): O26 `weaponFired` is emitted by none of its weapon files
- D enemies_builder (16): O28 ENEMIES 2 on main 4d7e88cd: merge, measure on DV16, take the 202 stand-ins out, mail it (the lead, 3:45 and 4:49 AM ...; O30 * The seven land twists (Briar Snags, Lingering Bile's other carriers, Sand Ridges, Shatter Shards, Cinder Fall, Fae ...; O32 Walls that stop a shot or clip a blast, a lane, a strip, a pool; O33 * The pool: the way-out recheck at the lock; "A boss boundary cancels both"; "A regular reveal teaches one pool"; the ...; O34 * The way-out rule ("safe gap", "open route", "visible free line"), the Charger's blind corner, the Crow Sweep's "safe ...; O35 * The tougher tier's health classes; the Plunderer's escape gates and the gold-runner event clock: not built; O36 * The Banner's group seeking, its octagon skin and refresh pulse: not built; O37 The Flier's orbit and the Burrower's 1.20 s travel cap: `flier_orbit_L` and `burrower_soil_travel_s` are in no setting; ...; O38 202 stand-in names (267 less 65: STATED by D): "the tables are to be taken out of the files (they are shadowed, not ...; O39 M9's plan side is a stand-in by the plan's mark terms until `attackCardLaysMark` is in the tree; O42 STAND-IN of the rules: `SpawnRequest` holds no heading; the director writes a velocity on the spawn tick; O192 * A Sapper's blast on boss-owned bodies: not built. "Only familiar Swarmer pressure" of the event-only lesson (the beat ...; O246 Addendum 009: every reader of solids goes through `field.solidsNear` or `solidsOf(state)`; name the files, and any that ...; O252 A ride of LA1.6 throws at its first spawn: `The card "Back Kick, Plunderer" holds no s measure 0 in its field When` ...; O296 `hazardEnded.body` is optional in the contract: where the rules send none the sound hears nothing. E066 (a shot of the ...; O301 **new** BUILD-24: a regular's strike unwarned. D's part: `Enemy.act` (ENEMIES ACT, ordered by the lead at 5:17 AM MT, D's first ...
- D2 elites_builder (6): O45 The veteran trims (no Level 6 trim is built); O46 Taking the table out of `reads.ts`; O47 Children out of a rally and the child form, pools, slow patches (and the beats `glyph`, `snag` that go with them; ...; O49 Clipping a lane or a shot at boundary walls (LR71); O258 Sunburst Split-Orb's second class is in DV16 d79eb59 (`strikeClasses`: STATED by the data agent); the twelve box ...; O305 **new** BUILD-24: the Rally's gait
- E cards_chests_builder (1): O56 The cards' call at a Clear
- F scene_builder (11): O60 SCENE 18: the ring at the shown spot first (`BossFight.ringShown`: the lead, 4:49 AM MT, B), then the lead's list of ...; O62 F1 of the map: a stand-in by code for every hazard form, weapon and fusion, pickup, mount, mutation stage; a test that ...; O201 The test `unsent('scene', sent)` of the 81 cues; O272 R22: the rider's item carries `sinceBefore` (the second pop of the flip); O274 R24: the scene lists each of CONTRACT 3's `state.shapes` as an item of its own kind (x, y, size, angle, arc, t, look, ...; O276 R27: a word in a `warning` item's look that tells an event's mark from a boss call's entry mark; O277 R30: the live settings `highlight_enemy_attacks` and `danger_mark_palette` reach the painters on the sink; O279 R32, R33, R35: three words owed in the scene's report: is `DYNAMIC_SHAPES_KEPT` a budget of the scene's; that no grade ...; O281 R36: the gold cue of an elite that leaves, as a row or a look of its own; O283 R38, R39: a row `health` for an enemy's health mark (the painter is written and tested in MARKS 3, registered nowhere), ...; O289 R46, R47: an elite's item says it is a veteran (`FLAG.veteran`; CONTRACT 3 has `eliteArrived.veteran?`), and the ...
- G screens_app_builder (13): O64 The road past Loadout, the five run screens' wiring, the save's three calls, the packs' door, the mapper's two asks: ...; O65 The Settings: rows are bound in WORLD BOOT 2 (not on main). NOT DONE by G's own list: the Text size row at 125 % and ...; O66 remap_keys: the binder is on `agent/screens-2` b184730 ("the binder lays a view's keys, the prompt of the slot that ...; O68 A list that scrolls sideways does not scroll (the World map's lands, the Store's stock); O69 G2's asks 1, 2, 4 and the prober's (a `line` piece not drawn; a `free` box and a pill not sized to their words; no live ...; O71 M8 runs in the three reference windows only until the data names LR515 (g)'s numbers; O73 No screen sends an `app.*` signal to the sound; the app does not make the engine (no tap, no cover, ...; O202 The test `unsent('app', sent)` of the 81 cues; O206 `{pack}` (`menu.packs.added`, `.removed`), with K1: the keys are named and filled in `src/packs` (`owned.ts` l.15, ...; O207 compose.ts tells the painter no part: the rect item of an element with a `part` is to gain `piece: { part, state, pt }` ...; O265 WORLD BOOT 3 on main 4d7e88cd (G's two mends and G3's two), one whole npm test, mailed when green; behind it, in the ...; O287 R43: Level Select opens the World Map (the app opens the Land view today), and the app is wired to G2's reducers of ...; O291 BUILD-22, C.5: `src/ui/binders/level_up.ts` l.210 to l.220 (lines set smaller until they hold) stays as a STAND-IN ...
- G2 screens_helper_2 (9): O70 * G2's ask 5, faults of two composed files (the refund's wallet above the dim; the Upgrades' "nothing to refund" line); O76 * `turn_left`, `turn_right`: the step is read from the plan by name (`reduce_motion_plinth_snap_deg`; the binding row of ...; O78 Stand-ins in the binders: a row's lock and a mount's land read from the catalogue's "Opened by" cell; the mutations' ...; O79 * Six faults of composed files seen at 125% and 150% (ATTACK SPEED on the row's edge, a title's rule through its letters, ...; O83 * A keyboard on an iPad or a touch on the computer has no composed plate; O86 * Codex details are composed for three Armoury entries and four Bestiary bodies only; `show` throws for an entry not met; O88 * The storage banner on Main and the other-tab notice on Title have no composed moment; O208 The save's `Account` type in `g2/account.ts`: "I swap when it lands"; O285 R41: with packs on, the Settings binder takes its layout from the packs' seam `settingsLayout(where, family, textPct)`. ...
- H riders_builder (4): O92 The kept-alive rider through the contract (a stand-in rides until then); O95 * 300 seeds; `--model-way` rows on real modules; the rider who skips the Revive; the frames half of determinism; O211 `bots/out/levels.md` is stale (the table of 8c7da2501, before t21); `node bots/run.mjs --check` was not run on the tree; O247 Addendum 009: every reader of solids of the riders goes through the one reader, so a cleared prop stops no rider's ...
- J boss_builder (4): O106 Rule 5 (the walled fields) and rule 7 on a walled field: the state holds no map wall; O187 * M9 over J's own cards (the boss cards its folder plays): no top block of J names a test of a ground mark for them. The ...; O245 Addendum 009: J's lines were "STATED, not run" in its report (`boss_builder.md` on `agent/boss` 401f451). J OVER is on ...; O270 J POSE (R19): the boss writes `BossFight.pose`, `Enemy.act` and `fight.role`, and `BossFight.ringShown` and ...
- J2 boss_roles_builder (5): O111 The standard as a body a weapon can hit: built, STANDARD r1 cd02eaf (`role.ts` `addPart`, `PART_FORM`; 18 tests; the ...; O115 todo on main 4d7e88cd (MEASURED in my run): "hangs back at Slow, keeping its distance from the rider (l.477): waits for ...; O118 todo: the gate unbars and the Runner that got away is taken out, the ring paid; O251 No played fight of the Warchief's own level: the frame calls no role (its `warning` throws for a fight that is neither ...; O298 **new** M9 over J2's own cards (the roles' kit cards): no top block of J2 names a test of a ground mark for them (split from ...
- L1 lords_builder (3): O126 D3's thin neutral trail and D7's pivot; O242 LORD 009 with its FIX and LORD SHIELD 74798b59 is on main with T26 (MEASURED). LORD 009 1: the test takes the field's ...; O299 **new** M9 over L1's own cards (the cards of its lords): no top block of L1 names a test of a ground mark for them (split from ...
- L2 sample_mapper (4): O130 The events of the rim: the rules move `ring.r`, nothing tells the screen; O215 A7's turned fit has no test of its own (the first pair fitted in every test); O216 The Monarch's own moments and the hazards' group that outlives its card; O300 **new** M9 over L2's own cards (the cards of its lords): no top block of L2 names a test of a ground mark for them (split from ...
- DATA pipeline_builder (5): O137 A view `runnerLand(land)`; O139 The screens helper's parsed locks, mount land, value kind, charge setting; the lesson-showing rules; O217 `src/sound/ends.ts` and `triggers.ts` still read the sound's own files, not the data's views `soundEnds` and ...; O218 The land table's overrides of a role's kit cards by land, as a view (J2 asks); O278 R31 (the paint's numbers of the danger marks by name) and land 5's nine of R44, for DV18; with them, asked for DV18: ...
- S1 core_math_builder (1): O306 **new** BUILD-24: S020 and S021 at one trigger
- T1 tools_builder (1): O221 One whole gate run, the result in one mail: ordered again on 4d7e88cd as GATE T26, with its lines by owner (the lead, ...
- V1 scaffold_builder (7): O157 H6 in full: the writer's claim shared between tabs, Take over, the other tabs read-only; O160 The lost graphics context survived, in `src/core/` with the packs owner; O161 * `visibilitychange` in a real browser; O225 SIGNS B: the Marshal walks only by `warlord.keep_L`; in the tests he stands; O264 SIGNS B, land 7: `horsethief.shadow_head_L` has no name in the data; the rule is proved on a stand-in ...; O286 R42: SAVES 3 116394c4 (`account.doors`, `lockLine(door)`, `isDoor(door)`; SAVES 2 on one history with SIGNS B): built, ...; O293 BUILD-22, C.6: one line back on the Skylord's shards (which flight time is built); the Warlord's kneel: three picks to ...
- K1 sandbox_prober (1): O269 PACKS on main 4d7e88cd with the whole counts and `npm run packs` (the lead, 4:49 AM MT; K1's word of 4:22 AM MT). The ...
- Q bodies_builder (3): O173 The values of `plan-lines.mjs` (18, and six more of LR175 for the rim: 24) have no name in `src/data`: "Values by the ...; O174 Of the bodies, after BODY ELITE 2b0a6da3 (the elite's own death, the rim going dark, the veteran ring, the gaps of ...; O228 No elite hound stands in the run of seed 20261202 before it ends: the hound's elite is shown by the dev page's strips ...
- Q floors_builder (2): O229 P10 after LOOT 21663cb0 (the gems and the gold) and CHEST a68541e (the three chests, the four pickups): the three ...; O231 The base in one layer with no mirror figure (a tile whose edges fade, or a tile painted to repeat): not tried; the ...
- Q sheets_builder (1): O284 R40: the door calls `void ready.then(() => installField())` and the part `ui-kit` lies in the pack `common`; WORLD 4 ...
- no owner named (1): O188 GATE 19B b59b4dea: MEASURED, not on main; `agent/gate` holds 4d7e88cd since 29a78c95 (MEASURED at the fetch of 5:02 AM ...
- Q effects_painter (1): O234 FX DEATH (Q7, P12): the real level from the replay at the four windows beside FX7-1, the death at 100 and 400 percent ...
- Q kit_builder (1): O238 The enemy's health bar and the numbers (`level.enemy.health`, `level.number`): not begun
- Q marks_painter (1): O259 MARKS (the marks' painter, `agent/world-marks`): the pairs on the painted floor, the stills at the four windows, the ...

### 2.2 The lead's: built, and waiting on a landing or a trial

The order by name, as it stood since 3:28 AM MT (the lead's mail of 3:32 AM MT, point 1; O1 and O135 of rev 3): **CONTRACT 3 83b27c6f first, DV16 d79eb59 behind it, then every mailed green rev on fa0ae7a1.** It was kept: MEASURED by `git log --first-parent origin/main`, the merges of T26 stand in this order, oldest first:

| Place | Rev | On main 4d7e88cd (MEASURED) | Rows that name it (open; closed by it) |
|---|---|---|---|
| 1 | CONTRACT 3 `83b27c6f` | yes | O111 O267 closed: O1 O240 |
| 2 | DV16 `d79eb59` | yes | O135 O258 |
| 3 | B 009 and B1 WALLS, with B 009 FIX `9b9b1526` | yes | closed: O241 |
| 4 | PACKS `dfeb0609` | yes | O285 closed: O162 |
| 5 | PARTS 4 `0e63f02` | yes | closed: O168 |
| 6 | ASKS rev 22, with OWED rev 3 `3e5170d` | yes |  |
| 7 | CARDS O55 `2eb1655` | yes | closed: O55 |
| 8 | JUDGED 3 and WALK MARK `47ac0ba7` | yes | closed: O100 |
| 9 | SOUND 5b `547a39f3` | yes | closed: O220 |
| 10 | MARKSMAN `4e5128c` | yes | O213 |
| 11 | BOSSES P2 `947cdebb` | yes | O109 O251 |
| 12 | LORD 009, its FIX and LORD SHIELD `74798b59` | yes | O242 closed: O123 |
| 13 | LORD 8 1 `6e8504fd` | yes | closed: O129 O214 |
| 14 | ELITES `f2ebed5` | yes | closed: O193 O257 |
| 15 | SCENE 16 `6c866943` | yes | closed: O227 |

Before it, T23 (main 1f6cef35, the lead's mail of 3:45 AM MT): WORLD 2 `54c7c73c` (on main: MEASURED), SCENE 15 `9b863906` (on main: MEASURED), J OVER `caae3db` (on main: MEASURED). Dropped from trial t24 for a conflict in a report file and mailed again by their owners: SIGNS A LA3 34b3e87 (as SIGNS A LA3 1), SAVES 2 00daab4 (as SAVES 3).

Trial t27, on 4d7e88cd, in the lead's order of 4:49 AM MT (STATED; `origin/trial/t27` stood at `750dc773` at my fetch; a trial branch is read, never merged). "In the trial's tree" is MEASURED by `git merge-base --is-ancestor <rev> origin/trial/t27`; none is on main:

| Place | Rev | Owner | In the trial's tree | On main | Rows that name it |
|---|---|---|---|---|---|
| 1 | CONTRACT 3A `6ac00561` | A | yes | no | O250 |
| 2 | DV17 `d30a6ea3` | the data | yes | no | O87 O128 O135 O136 O141 O273 |
| 3 | SCENE 17 `5a7c428f` | F | yes | no | O60 O271 |
| 4 | SIGNS B LA8 `3a312ca1` | V1 | yes | no | O122 |
| 5 | LORD 5-8 2 `c4a73026` | L2 | yes | no | O133 O243 O307 |
| 6 | BOMBARDIER `1ea6a8e2` | J2 | yes | no | O213 |
| 7 | BOSSES P3 `c1777721` | J | yes | no | O109 O110 |
| 8 | SIGNS A LA4 and LA5 `b8f57a70` | E | yes | no | O122 |
| 9 | B INSIDE `178c0b73` | B | yes | no | O6 O263 |
| 10 | MARKS FLOOR on MARKS KIT c80eb0c4 `54d73db5` | the tools | yes | no | O150 O282 |
| 11 | WORLD 3 `e5031175` | Q1 | yes | no | O233 O253 |

Not in t27; each comes on this main with one whole test (the lead, 4:49 AM MT, C): G WORLD BOOT 3, then G3's C.4 d9d8ec42 and G2's SCREEN ROAD 2 in the trial after; K1 PACKS; C WEAPONS 4; D ENEMIES 2; D2 ELITES 2; E SIGNS A LA3 1; L1 LORD 009 1; V1 SAVES 3 with `account.doors` (R42); J J POSE (R19) and the shown spot's two fields; F SCENE 18; the data DV18 (R31, land 5's nine of R44); H rides once on trial/t27 when it is named; the tools GATE T26; the painters WORLD 4 (KIT, FX 3, MARKS 3, BODY ELITE, OGRE, LOOT 2 with R40). Mailed green since and not in that list: SOUND 6 cdd9dcfc (S1's mail of 5:00 AM MT; MEASURED: it holds 4d7e88cd).

The rows that wait on a landing or a trial:

- O6 (B): The Herald gives no shove while its stilts are planted wide: built in B INSIDE 178c0b73 (`onWideStilts` in `standOf` .... Waits on: trial t27 (listed by the lead, 4:49 AM MT; not landed): B INSIDE 178c0b73
- O15 (C): A `.real.test.ts` for each of the four new fusions: whole (3c180de C's two, 778be87 the helper's two): STATED by C's .... Waits on: landing of WEAPONS 4, once C mails it green (O14); 1a4aa38 and 49bd35d9 are not on main (MEASURED)
- O17 (C): STAND-IN of the rules: the further damage a mutation's Shock and Rot marks add to a weapon's hit is not charged to the .... Waits on: landing of WEAPONS 4, once C mails it green (O14); 1a4aa38 and 49bd35d9 are not on main (MEASURED)
- O18 (C): STAND-IN of the rules: `mutation_cc_cap`'s push is held for each request, not as a sum over a second for each body: .... Waits on: landing of WEAPONS 4, once C mails it green (O14); 1a4aa38 and 49bd35d9 are not on main (MEASURED)
- O20 (C): STAND-IN of the rules: Halo is paid after the weapons' own kill heals of the tick: ended at 1a4aa38 (STATED by C's mail .... Waits on: landing of WEAPONS 4, once C mails it green (O14); 1a4aa38 and 49bd35d9 are not on main (MEASURED)
- O23 (C): `plan_words.ts` onto the data's views: done at ef2a1630 (STATED by C's mail of 3:29 AM MT). Waits on: landing of WEAPONS 4, once C mails it green (O14); 1a4aa38 and 49bd35d9 are not on main (MEASURED)
- O24 (C): A reader of the Freeze in `frame.ts`: done at 77dd1f8 (STATED by C's mail of 3:29 AM MT). Waits on: landing of WEAPONS 4, once C mails it green (O14); 1a4aa38 and 49bd35d9 are not on main (MEASURED)
- O67 (G): The layouts of fusion, land_rules, post_revive, revive_prompt: MEASURED, carried on `agent/screens` 1f5ec825, .... Waits on: landing of the door and the screens' revs (WORLD BOOT 3)
- O87 * (G3): The 7 lords' lore in the Bestiary. `nameOf` knows the land codes (STATED by G3: MEASURED on 468fd424, which holds main .... Waits on: landing of DV17 d30a6ea3 (`views.bestiaryLore(id)`; trial t27), then G3's line (STATED by G3's answer, 5:24 AM MT)
- O89 (H): RIDE: done twice (RIDE DV15 32cbfb28c, RIDE T22 d3d7e8e4b: STATED by H's mail of 3:50 AM MT) and not landed alone, and .... Waits on: the lead names trial/t27; then H rides once
- O90 (H): `npm run bots` prints M10 from the levels' record and fails on a cue outside the list; `bots/command.ts` calls .... Waits on: landing, with the RIDE (O89)
- O93 (H): 79 of 80 levels are `not built` in the ride of the levels: "the ride can only say so". Waits on: the landings of the modules (bosses, lords, enemies, weapons)
- O94 (H): Addendum 007's rule 9: rule 1 alone is measured on DV15's data by the table's riders (the giant killed in 15 of 20 runs .... Waits on: the ride on trial/t27 (O89); BUILD-22, C.7: the gate's riders on LA1.1 with the slide on are in the report (`riders_builder.md` l.51, r4)
- O96 * (H): The riders' counts by row (phone, iPad) and an event level in the ride. Waits on: landing of the RIDE (O89). STATED by T1's answer (5:25 AM MT): the gate's M6 reads `caps` of every riders' record (`tools/gate.mjs` l.687, l.726; `readM6` in `tools/lib/gate2.mjs` l.349) and reads NOT BUILT while no record carries it. STATED by H: the record's caps are always six (`riders_builder.md` l.245)
- O109 (J): J1 of the map, J's part: BOSSES P2 947cdebb is on main with T26 (MEASURED); BOSSES P3 c1777721 is in trial t27. "The .... Waits on: trial t27 (listed by the lead, 4:49 AM MT; not landed): BOSSES P3 c1777721; J POSE is J's next (a row of its own)
- O128 (L1): `lord_hit_land_mult` of land 1 (given by the plan row's own note, LR58) is in no cell of `src/data`: the setting holds .... Waits on: trial t27 (listed by the lead, 4:49 AM MT; not landed): DV17 d30a6ea3 holds `views.landMults` (O141); then L1 reads it
- O133 (L2): F3's wait for a rider who stays outside: ruled by the manager (BUILD-22, C.3) and built in LORD 5-8 2 c4a73026; the .... Waits on: trial t27 (listed by the lead, 4:49 AM MT; not landed): LORD 5-8 2 c4a73026
- O135 (DATA): The measures of a form beyond the common ones: DV16 d79eb59 is on main (MEASURED). The lords' A list: done in DV17 .... Waits on: trial t27 (listed by the lead, 4:49 AM MT; not landed): DV17 d30a6ea3
- O141 (DATA): A view of `lord_hit_land_mult` by all eight lands: done in DV17 d30a6ea3 (`views.landMults`, `landMult(name, land)`: .... Waits on: trial t27 (listed by the lead, 4:49 AM MT; not landed): DV17 d30a6ea3
- O144 (S1): The sound on CONTRACT 3's events: SOUND 6 cdd9dcfc. "No trigger waits on CONTRACT 3 any more"; `signals.ts` reads the .... Waits on: landing of SOUND 6 cdd9dcfc (`agent/sound`; MEASURED: it holds 4d7e88cd; mailed to the lead green: STATED by S1's mail of 5:00 AM MT)
- O145 (S1): The cues that waited on CONTRACT 3: in SOUND 6, 1,356 cues, 1,275 with a trigger of the rules, 81 waiting (the app .... Waits on: landing of SOUND 6 cdd9dcfc (`agent/sound`; MEASURED: it holds 4d7e88cd; mailed to the lead green: STATED by S1's mail of 5:00 AM MT)
- O150 (T1): MARKS: the signature is checked (hashes, binding, signature, chain; no trust root held), a shipped picture outside .... Waits on: trial t27 (listed by the lead, 4:49 AM MT; not landed): MARKS FLOOR 54d73db5 on MARKS KIT c80eb0c4
- O213 (J2): The Marksman: MARKSMAN 4e5128c is on main with T26 (MEASURED). The Bombardier: BOMBARDIER 1ea6a8e2 on `agent/boss-2` .... Waits on: trial t27 (listed by the lead, 4:49 AM MT; not landed): BOMBARDIER 1ea6a8e2
- O219 (S1): The sound's lines for CONTRACT 3B: done in SOUND 6 (a null `enemyHit.weapon` is taken; `tests/sound/count.test.ts` and .... Waits on: landing of SOUND 6 cdd9dcfc (`agent/sound`; MEASURED: it holds 4d7e88cd; mailed to the lead green: STATED by S1's mail of 5:00 AM MT); then A's CONTRACT 3B (O250)
- O233 (Q sheets_builder): WORLD 3 e5031175 (Q1; on 1f6cef35 with BODY RIM daaa74fc, CHEST a68541e5, GIANT f8749277, MARKS 1 b49ab56, KIT .... Waits on: trial t27 (listed by the lead, 4:49 AM MT; not landed): WORLD 3 e5031175; WORLD 4 is Q1's next
- O236 (Q kit_builder): KIT 1 (Q8, P13): `public/assets/ui/` is not committed (`public/assets/` is committed by the packs' owner alone); no npm .... Waits on: WORLD 4 packs KIT (the lead, 4:49 AM MT); R10: the lead adds the script line in the landing that brings KIT to main
- O243 (L2): Addendum 009 on LA5.10 to LA8.10: in LORD 5-8 2 c4a73026 (`sample_mapper.md` l.6, r4: STATED by the block's title). Waits on: trial t27 (listed by the lead, 4:49 AM MT; not landed): LORD 5-8 2 c4a73026
- O253 (Q floors_builder): CHEST a68541e5 is packed in WORLD 3 e5031175 (the lead's list of 3:45 AM MT). The gems: retaken to PA3 by the manager's .... Waits on: trial t27 (listed by the lead, 4:49 AM MT; not landed): WORLD 3 e5031175; LOOT 2 with WORLD 4
- O256 * (B): The Courtyard's eight pillars: laid on every Walled Courtyard level of every land (which levels those are: MEASURED by .... Waits on: landing of B PILLARS 70cd7940 (holds main 4d7e88cd; mailed green or not: UNKNOWN to me)
- O263 (V1): SIGNS B, land 7: Between the Stilts cannot be earned in a ridden game: `src/sim/rider/index.ts` l.387 to l.388 .... Waits on: trial t27 (listed by the lead, 4:49 AM MT; not landed): B INSIDE 178c0b73 (O6)
- O271 (F): R20: a dead giant or boss stays listed for its hitstop and fall: in SCENE 17 5a7c428f, on a stand-in of `lord_death_s` .... Waits on: trial t27 (listed by the lead, 4:49 AM MT; not landed): SCENE 17 5a7c428f; then the three times of DV17 (R21)
- O273 (DATA): R21 (the three times of a giant's and a boss's death), R23 (`tell_last_key_share` and the two curves), R25 (B4's skid) .... Waits on: trial t27 (listed by the lead, 4:49 AM MT; not landed): DV17 d30a6ea3
- O280 (Q sheets_builder): R34: `npm run view` calls `install()`: answered by the pack owner with WORLD 3, no line is needed ("`npm run view` .... Waits on: landing of the door (O265)
- O282 (T1): R37: the plan's contrast screen as a check in Node: MARKS FLOOR 54d73db5 (`agent/gate`). NOT MEASURED there: Q6's two .... Waits on: trial t27 (listed by the lead, 4:49 AM MT; not landed): MARKS FLOOR 54d73db5
- O292 (G3): BUILD-22, C.4: each Codex entry's box takes the height its words need and the pane scrolls: built as C.4 cc1863d4, .... Waits on: the trial after t27, behind WORLD BOOT 3
- O307 **new** (L2): BUILD-24: F3's shield: in LORD 5-8 2 c4a73026, not on main. Waits on: trial t27 (listed by the lead, 4:49 AM MT): LORD 5-8 2 c4a73026

### 2.3 What moved since rev 4

- UNKNOWN to nothing (16): O268 O70 O76 O79 O83 O86 O88 O187 O30 O33 O34 O35 O36 O192 O161 O95
- UNKNOWN to another owner (6): O120 O224 O50 O59 O107 O110
- UNKNOWN to Brandon (1): O175
- UNKNOWN to not owed (1): O143
- UNKNOWN to the lead (2): O87 O96
- nothing to the lead (3): O256 O11 O155
- nothing to not owed (1): O222

### 2.4 Branch by branch: does it hold 4d7e88cd, and the lead's word for its next rev

MEASURED by `git merge-base --is-ancestor <main> origin/<branch>` on the heads fetched at 5:26 AM MT, for T26 (4d7e88cd), T23 (1f6cef35) and T22 (fa0ae7a1); the newest it holds is named. The third column is the lead's mail of 4:49 AM MT, C (STATED). "Merge origin/main now" (the lead): a branch that names T23 or T22 here had not done so at that fetch.

| Branch | Head | Holds | The lead's word for it | Rows |
|---|---|---|---|---|
| `agent/contract-3a` | `6ac00561` | T23 | CONTRACT 3A 6ac00561: in t27 | O250 |
| `agent/data-views` | `d30a6ea3` | T23 | DV17 d30a6ea3: in t27; DV18 next | O87 O128 O135 O136 O141 O273 |
| `agent/scene` | `5a7c428f` | T23 | SCENE 17 5a7c428f: in t27 | O60 O271 |
| `agent/scene-18` | `15d20b30` | T26 | SCENE 18: on this main, one whole test | O59 |
| `agent/signs-b` | `5a57d605` | T26 | SIGNS B LA8 3a312ca1: in t27 | O155 |
| `agent/lords-2` | `407abf7b` | T26 | LORD 5-8 2 c4a73026: in t27 |  |
| `agent/boss-2` | `31db0ca6` | T26 | BOMBARDIER 1ea6a8e2: in t27 |  |
| `agent/boss` | `eb357a2a` | T26 | BOSSES P3 c1777721: in t27; J POSE next |  |
| `agent/signs-a` | `71f9f1f8` | T26 | SIGNS A LA4 and LA5 b8f57a70: in t27; SIGNS A LA3 1 next |  |
| `agent/rider-field` | `e53c2fbb` | T26 | B INSIDE 178c0b73: in t27 | O11 |
| `agent/gate` | `b8208bd2` | T26 | MARKS FLOOR 54d73db5: in t27; GATE T26 next |  |
| `agent/world-sheets` | `84cc6b6d` | T26 | WORLD 3 e5031175: in t27; WORLD 4 next |  |
| `agent/screens` | `0946ed4d` | T26 | WORLD BOOT 3 |  |
| `agent/screens-2` | `431fda14` | T26 | SCREEN ROAD 2, in the trial after WORLD BOOT 3 |  |
| `agent/screens-3` | `c4a5bf63` | T26 | C.4 d9d8ec42, in the trial after WORLD BOOT 3 |  |
| `agent/packs` | `819553fd` | T26 | PACKS, with the whole counts and `npm run packs` |  |
| `agent/weapons` | `0d5237a2` | T26 | WEAPONS 4 |  |
| `agent/weapons-2` | `99aaff43` | T26 | with WEAPONS 4 (no word of its own) |  |
| `agent/enemies` | `120d3fa2` | T26 | ENEMIES 2 | O192 |
| `agent/elites` | `3f2f71cb` | T26 | ELITES 2 |  |
| `agent/lords` | `a5103d90` | T26 | LORD 009 1 |  |
| `agent/saves` | `5a57d605` | T26 | SAVES 3 | O155 |
| `agent/riders` | `9a2789c0` | T26 | rides once on trial/t27 when named |  |
| `agent/sound` | `6e30de04` | T26 | SOUND 6 (S1's mail of 5:00 AM MT; not in the lead's list) |  |
| `agent/capture` | `69e65f37` | T26 | no word in the mail |  |
| `agent/cards-chests` | `71f9f1f8` | T26 | no word in the mail |  |
| `agent/world-bodies` | `11dd6563` | T26 | WORLD 4: BODY ELITE |  |
| `agent/world-giants` | `f7d52ed4` | T26 | WORLD 4: OGRE |  |
| `agent/world-floors` | `aceb7614` | T26 | WORLD 4: LOOT 2 |  |
| `agent/world-marks` | `43ae036b` | T26 | WORLD 4: MARKS 3 |  |
| `agent/world-kit` | `8ef541d5` | T26 | WORLD 4: KIT |  |
| `agent/world-effects` | `870de8ce` | T26 | WORLD 4: FX 3 |  |
| `agent/world-rider` | `a0e2bab2` | T26 | no word in the mail |  |
| `agent/parts` | `98e1cfbe` | T26 | PARTS 4 is on main; this branch carries the mapper's report |  |
| `agent/phase2-map` | this commit | T26 | this rev | |

32 of 35 branches hold T26; 3 hold T23 and not T26; 0 hold T22 only; 0 none of the three.

### 2.5 CONTRACT 3 is on main: each owner's row, as it stands

The second column is the table "What each owner fills (nothing breaks until he does)" of `src/sim/contract/README.md` on main 4d7e88cd, l.449 to l.459, word for word (STATED by A's file). The third is MEASURED by me on main: for each word, the count of files under the owner's folder that name it (`git grep -l -E '\b<word>\b' origin/main -- <folder>`). A 0 says the word is named nowhere in the folder, so that part is not filled on main. A count above 0 says the word is named, not that the fill is done: I read no code for it, and a short word (`act`, `role`, `mark`, `lower`, `shown`, `group`) also counts other uses. What an owner has filled on a branch is in its rows (the fourth column), not here.

| Owner | His (README, word for word) | Named in his folder on main: word, files | Rows |
|---|---|---|---|
| B, rider (`src/sim/rider`) | `rise` (R2) with `run.extraTryUsed`, `stats.rises`, `rider.reviveSafetyUntil`, `revived.source`; `stats.firstSteerTick`; `shoveWay`; `rider.rearHoof`; `RunStart.keptAlive`; the box's swept test; `lord_hit_grace_s`; the camera's aim by `BossFight.ringShownOff`; `riderMoved`, `riderTurned`, `riderBumped`, `auraEnded` | `extraTryUsed` 1, `rises` 1, `reviveSafetyUntil` 0, `firstSteerTick` 0, `shoveWay` 1, `rearHoof` 0, `keptAlive` 0, `lord_hit_grace_s` 0, `ringShownOff` 1, `riderMoved` 0, `riderTurned` 0, `riderBumped` 0, `auraEnded` 0. Named nowhere: 9 of 13 | O10 O16 O84 O92 O267 O268 O120 O6 |
| B, field (`src/sim/field`) | `raise`, `lower`, `state.field.barriers` and the barriers in `solidsNear` and `freePlace`; `state.field.bounds`; the solids' new classes; `cards.atClear?.()` in `beginClear`; `propBroken`, `itemDropped`, `freezeEnded`; `pickupCollected.size`; `PickupKind` in `placePickup` | `raise` 0, `lower` 1, `barriers` 0, `bounds` 2, `atClear` 0, `propBroken` 0, `itemDropped` 0, `freezeEnded` 0, `PickupKind` 0. Named nowhere: 7 of 9 | O8 O11 O12 O19 O56 O119 O255 O256 |
| C, weapons (`src/sim/weapons`) | `state.shapes`; `build.own`; `weaponFired`, `statusLaid`, `enemyHit.shockSpent`; `Enemy.shown`; a null `weapon` in its two tests of pick 10 (and the sound in `src/sound/signals.ts` l.100); `Barrier.stopsShots` | `shapes` 13, `weaponFired` 0, `statusLaid` 0, `shockSpent` 0, `shown` 2, `stopsShots` 0. Named nowhere: 4 of 6 | O22 O26 O14 O250 |
| D, enemies and director (`src/sim/enemies`, `src/sim/director`) | the hazards' new fields and the box; `attackBeat`, `enemyBeat`, `hazardEnded` in place of its own events; `heading`, `parent`, the form `child`; `pose`, `facing`, `rallyUntil`, `takenMult`, `holdAttackUntil`, `act`; `eliteWithdrawn.pos`, `eliteArrived.veteran`; `landRuleMet` | `attackBeat` 0, `enemyBeat` 0, `hazardEnded` 0, `heading` 17, `parent` 3, `pose` 5, `facing` 5, `rallyUntil` 3, `takenMult` 0, `holdAttackUntil` 0, `act` 2, `veteran` 1, `landRuleMet` 0, `effect` 8, `again` 9, `group` 12. Named nowhere: 6 of 16 | O32 O42 O47 O49 O57 O112 O113 O114 O170 O267 |
| E, cards and chests (`src/sim/cards`, `src/sim/chests`) | `atClear`; the chests' call `cards.gainXp(state, ctx, 0, 'clear')` goes | `atClear` 0. Named nowhere: 1 of 1 | O56 |
| J, boss, and the lords (`src/sim/boss`) | the fight's new fields; `ringShown` and `ringShownOff` from `fight.own` to the fight; the form `part`; `attackBeat`, `bossBeat`, `lordPhase`, `lordKilled` with `stats.lordKilled`, `bossEscaped`, `ringChanged`, `ringFell`; `role` and `dread` on `bossWarning` | `ringShown` 1, `ringShownOff` 1, `attackBeat` 0, `bossBeat` 0, `lordPhase` 2, `lordKilled` 2, `bossEscaped` 2, `ringChanged` 0, `ringFell` 0, `dread` 0, `role` 13. Named nowhere: 5 of 11 | O106 O111 O118 O126 O130 O216 O244 O242 |
| F, scene (`src/scenes`) | draws `state.shapes`, a hazard's `mark`, the box, `ringShown`, `ring.next`, `ring.gates`, the figures, `Enemy.shown`, `pose` and `act`; the rows `part` and `child` of its form table are laid empty with this cut | `shapes` 12, `mark` 15, `ringShown` 0, `gates` 0, `shown` 7, `pose` 0, `act` 0. Named nowhere: 4 of 7 | O57 O60 O62 O170 O244 |
| G, app (`src/app`, `src/ui`) | `Game.setDiagnostic`, `startRun`'s `buildCommit`; Results and the save read `stats.lordKilled`, `stats.rises` | `setDiagnostic` 0, `buildCommit` 2, `lordKilled` 0, `rises` 159. Named nowhere: 2 of 4 | O265 |
| H, riders, and I, capture (`bots`, `src/capture`, `tools`) | `keptAlive` in a ride; `buildCommit` handed to `startRun` | `keptAlive` 0, `buildCommit` 9. Named nowhere: 1 of 2 | O92 O89 |

Not in that table, MEASURED: under `src/sim/rider` on main the hazards' new words are read nowhere (`.effect` 0, `.again` 0, `.group` 0; D2 measured the same on trial/t24, `elites_builder.md` l.43, r4), while the enemies' folder names them. Who reads them is O268 (UNKNOWN). The chests' call `cards.gainXp(state, ctx, 0, 'clear')`, which "goes": the words stand on main only in the contract's own README and `modules.ts` (MEASURED by `git grep -F`), so under `src/sim/chests` the call is written otherwise or is gone; I did not read which.

The flips CONTRACT 3B waits for (the lead, 4:49 AM MT, B; O250), line by line, MEASURED on main 4d7e88cd (the line is there as named; whether it still needs the flip is its owner's word): `AnyShape`: B `src/sim/rider/geometry.ts` l.58, H `bots/policy.ts` l.247, F `src/scenes/level/dev/ride.ts` l.17, J `tests/sim/boss/helpers.ts` l.320. `PickupKind`: B `src/sim/field/index.ts` l.233, F `tests/scenes/level/model.test.ts` l.302. A null weapon: C `burn.test.ts` l.47 and `mutation.test.ts` l.98, S1 `src/sound/signals.ts` l.100. `EVENT_TYPES`: S1 `count.test.ts` l.80 and `triggers.ts` l.5. Done by its owner's word so far: S1's three (SOUND 6 cdd9dcfc, not landed; O219). The shown ring spot: J writes `BossFight.ringShown` and `ringShownOff` beside `fight.own`'s two, B's camera reads the contract's field first, F draws the ring there in SCENE 18.

### 2.6 The requests R19 to R47 (`kit/REQUESTS.md` on main), beside the rows

The first four columns are the lead's file on main 4d7e88cd (STATED; the state is its last column, cut to the parts that say where it stands, without the numbers it quotes). The fifth is the row here that carries it. R1 to R18 were rows of rev 3 or are on main with SCENE 16 (O227, closed).

| R | Asked by | Of whom | State in the file | Row | Waits on |
|---|---|---|---|---|---|
| R19 | the giants' painter (Q3B) | the scene agent, with the boss agent | ordered of the scene agent and the boss agent Dec 3, 2026, 3:45 AM MT, for `SCENE 17`; ordered of the boss agent Dec 3, 2026, 4:03 AM MT as `J POSE` on the `main` that holds `CONTRACT 3` (the lords' role is the first lords' ... | O57 O270 | another owner; nothing |
| R20 | the giants' painter (Q3B) | the scene agent, with the boss agent | ordered of the scene agent and the boss agent Dec 3, 2026, 3:45 AM MT, for `SCENE 17`; in `SCENE 17` 5a7c428f (`agent/scene`), STATED by the scene agent | O271 | the lead |
| R21 | the giants' painter (Q3B) | the data agent | ordered of the data agent Dec 3, 2026, 3:45 AM MT, for `DV17`; in `DV17` d30a6ea3 (`agent/data-views`), STATED by the data agent Dec 3, 2026, 4:28 AM MT | O273 | the lead |
| R22 | the rider's painter (Q4) | the scene agent | ordered of the scene agent Dec 3, 2026, 4:06 AM MT, for `SCENE 18` (the lead's mail of 4:03 AM MT told the row wrong from memory and was corrected at 4:06 AM MT with the row's own words) | O272 | nothing |
| R23 | the second lords' agent (L2) | the data agent | ordered of the data agent with its next rev; in `DV17` d30a6ea3, STATED by the data agent Dec 3, 2026, 4:28 AM MT | O273 | the lead |
| R24 | the effects' painter (Q7) | the scene agent | ordered of the scene agent Dec 3, 2026, 4:31 AM MT, for `SCENE 18` | O274 | nothing |
| R25 | the boss agent (J) | the data agent | in `DV17` d30a6ea3 (`agent/data-views`), STATED by the data agent Dec 3, 2026, 4:28 AM MT | O273 | the lead |
| R26 | the boss agent (J) | the contract agent | ruled yes by the lead and ordered of the contract agent Dec 3, 2026, 4:12 AM MT | O275 | CONTRACT 4 |
| R27 | the marks' painter (Q6), its request 1 | the scene agent | ordered of the scene agent Dec 3, 2026, 4:31 AM MT, for `SCENE 18` | O276 | nothing |
| R28 | the marks' painter (Q6), its request 2 | the scene agent | ordered of the scene agent Dec 3, 2026, 4:31 AM MT, for `SCENE 18` | O261 | another owner |
| R29 | the marks' painter (Q6), its request 3 | the scene agent; the contract agent if the state lacks it | ordered of the scene agent Dec 3, 2026, 4:31 AM MT, for `SCENE 18` | O260 | another owner |
| R30 | the marks' painter (Q6), its request 4 | the scene agent, with the app and screens agent (as R14) | ordered of the scene agent Dec 3, 2026, 4:31 AM MT, for `SCENE 18` | O277 | nothing |
| R31 | the marks' painter (Q6), its request 5 | the data agent | ordered of the data agent Dec 3, 2026, 4:31 AM MT, for `DV18` | O278 | nothing |
| R32 | the marks' painter (Q6), its request 6 | the scene agent | ordered of the scene agent Dec 3, 2026, 4:31 AM MT, with `SCENE 18` | O279 | nothing |
| R33 | the marks' painter (Q6), its request 7 | the scene agent, with the light and grade owner (R2) | ordered of the scene agent Dec 3, 2026, 4:31 AM MT, with `SCENE 18` | O261 O279 | another owner; nothing |
| R34 | the marks' painter (Q6), its request 8 | the pack owner (Q1) | answered by the pack owner with `WORLD 3` e5031175, Dec 3, 2026, 4:26 AM MT: no line is needed, `npm run view` opens the game's page and the door paints it (MEASURED by it in a scratch join) | O280 | the lead |
| R35 | the marks' painter (Q6), its request 9 | the scene agent | ordered of the scene agent Dec 3, 2026, 4:31 AM MT, with `SCENE 18` | O279 | nothing |
| R36 | the marks' painter (Q6), its request 10 | the scene agent, with the elites agent | ordered of the scene agent Dec 3, 2026, 4:31 AM MT, for `SCENE 18` | O281 | nothing |
| R37 | the marks' painter (Q6), its request 11 | the tools agent | ordered of the tools agent Dec 3, 2026, 4:31 AM MT, as `MARKS FLOOR` | O282 | the lead |
| R38 | the marks' painter (Q6), its request 12 | the scene agent | ordered of the scene agent Dec 3, 2026, 4:31 AM MT, for `SCENE 18` | O283 | nothing |
| R39 | the marks' painter (Q6), its request 13 | the scene agent | ordered of the scene agent Dec 3, 2026, 4:31 AM MT, for `SCENE 18` | O283 | nothing |
| R40 | the marks' painter (Q6), its request 14 | the pack owner (Q1) | ordered of the pack owner Dec 3, 2026, 4:31 AM MT, for `WORLD 4` | O284 | nothing |
| R41 | the packs' agent (K1) | the second screens helper (G2) | the packs' agent's pick stands unless the helper says no with a reason; told to both Dec 3, 2026, 4:25 AM MT | O285 | nothing |
| R42 | the second screens helper (G2) | the save's seat (V1), with the app and screens agent | ordered of the save's seat Dec 3, 2026, 4:27 AM MT, with `SAVES 3` | O286 O287 | nothing |
| R43 | the second screens helper (G2) | the app and screens agent (G) | ordered of the app and screens agent Dec 3, 2026, 4:25 AM MT | O287 | nothing |
| R44 | the cards and chests agent (E, in the seat of SIGNS A) | the data agent | land 4's eight in `DV17` d30a6ea3 (STATED by the data agent, 4:28 AM MT); land 5's nine for `DV18` | O273 O278 | the lead; nothing |
| R45 | the cards and chests agent (E, in the seat of SIGNS A) | the scene agent | ordered of the scene agent Dec 3, 2026, 4:31 AM MT, with `SCENE 18` | O288 | another owner |
| R46 | the bodies' painter (Q3) | the scene agent | ordered of the scene agent Dec 3, 2026, 4:38 AM MT, for `SCENE 18` | O289 | nothing |
| R47 | the bodies' painter (Q3) | the scene agent | ordered of the scene agent Dec 3, 2026, 4:38 AM MT, for `SCENE 18` | O289 | nothing |

### 2.7 The UNKNOWN rows: the one question that would end each, and whom it is asked of

Rev 4 held 31 rows in this table (a wait or a gate line UNKNOWN). 2 are in it still; 29 are placed in this rev (O30 to nothing, O33 to nothing, O34 to nothing, O35 to nothing, O36 to nothing, O50 to another owner, O59 to another owner, O70 to nothing, O76 to nothing, O79 to nothing, O83 to nothing, O86 to nothing, O87 to the lead, O88 to nothing, O95 to nothing, O96 to the lead, O107 to another owner, O110 to another owner, O120 to another owner, O143 to not owed, O161 to nothing, O175 to Brandon, O187 to nothing, O189 closed, O192 to nothing, O222 to not owed, O224 to another owner, O256 to the lead, O268 to nothing), each by the lead's answer of 5:17 AM MT or by its owner's answer, named in the row; 5 more are in the table, the rows of BUILD-24 whose gate line I cannot read (its text is in no file I can read). The questions of rev 4 were mailed at 5:19 to 5:21 AM MT (the lead's order of 5:17): one mail an owner, each question with my pick; the lead's eleven in one mail. Ten mails went out and all ten owners answered, received 5:20 to 5:24 AM MT: D, F, B, G3, D2, V1, J, H, T1, G (O189 is closed by G's, section 3.1). One question is new and not yet answered: the frames half of determinism (O95), asked of I. Not answered at this writing: the lead on my four picks (O175 and O143 are placed by what the kit and the register say, STATED and MEASURED in their rows; O195 and O138 stay here).

| Id | Owner | What is UNKNOWN | The one question | Asked of |
|---|---|---|---|---|
| O138 | DATA | the wait: A name for "at most once a second": the plan's line holds no numeral | May the data name the clock of lingering ground (`game-plan/ENEMIES-bosses.md` l.158: a word, no numeral)? (Mailed to the lead at 5:21 AM MT with the pick: yes, by a row of `pipeline/settings.prose.tsv`, marked as a PICK with the plan line) | the lead, for the manager |
| O195 | E | the wait and the gate line: Nothing in `src/` reads the reveal schedule (E1) to write `RunStart.loan` at Ride; `createState` leaves it null. "Who ... | Who writes `RunStart.loan` at Ride from the reveal schedule, and which gate line reads it? (Mailed to the lead at 5:21 AM MT with the pick: G's `startRun`, from one function E exports; the blockout plays. MEASURED: no file of `src/app` or `src/ui` names `loan` on main) | the lead |
| O301 (not of rev 4's 31) | D | the gate line: BUILD-24: a regular's strike unwarned. D's part: `Enemy.act` (ENEMIES ACT, ordered by the lead at 5:17 AM MT, D's first ... | Which gate line does a regular's unwarned strike block (BUILD-24, point 1): M9, the blockout plays, or none? | the lead |
| O302 (not of rev 4's 31) | F | the gate line: BUILD-24: a regular's strike unwarned. F's part: the stand-in's wind-up | Which gate line does a regular's unwarned strike block (BUILD-24, point 1): M9, the blockout plays, or none? | the lead |
| O303 (not of rev 4's 31) | Q sheets_builder | the wait and the gate line: BUILD-24: a regular's strike unwarned. Q1's part: the painted keys | Do the painted keys of a regular's wind-up (BUILD-24, point 1) wait on the scene's stand-in or on nothing, and which gate line do they block? | the lead |
| O304 (not of rev 4's 31) | Q bodies_builder | the wait and the gate line: BUILD-24: a regular's strike unwarned. Q3's part: the painted keys | Do the painted keys of a regular's wind-up (BUILD-24, point 1) wait on the scene's stand-in or on nothing, and which gate line do they block? | the lead |
| O305 (not of rev 4's 31) | D2 | the gate line: BUILD-24: the Rally's gait | Which gate line does the Rally's gait block (BUILD-24)? | the lead |

By whom they are asked of: the lead 7.

## 3. The rows

### A contract_builder (5)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O2 | The bed over every level (A2 of the map: one ride a level, 80 of 80 end). No report file of A is pushed under `work/reports/`, so its own NOT DONE is UNKNOWN | `work/PHASE-2-MAP.md` l.176 | riders_builder (the ride without a cell) | plays |
| O3 | Skipped by design, 28 tests: in seven suites of the bed (run-away twice, run-every-tick, run-purchases, run-wall, run-wide-block, run-wide) the other order of module construction (1 a suite) and the three tests of the save at a checkpoint: `suite.more` is set on the scripted steer alone, where they run | `tests/sim/integration/suite.ts` l.68, l.86; `run-scripted.test.ts` l.6 | not owed: by design | none |
| O4 | Skipped by design, 1 test: "addendum 005, rule 7: the giant cries ..." for the rider who steers straight away (`rally` false: the giant can call no helper on him) | `tests/sim/integration/fight.ts` l.42 | not owed: by design | none |
| O250 | Four rows of CONTRACT 3 are cut as types, with the last line waiting on other owners' files: H1 (`Hazard.shape` stays a `Shape`; `AnyShape` is exported: four readers outside the contract break), S4 (`Pickup.kind` stays a string; `PICKUP_KINDS` is exported), H13 (`weapon` stays a `DataId`; `source?: 'enemy'` is in), and the 19 new events not in `EVENT_TYPES` | the lead's mail of 4:49 AM MT; `src/sim/contract/README.md`, picks 7, 8, 10 (main) | CONTRACT 3B, when these lines are done (the lead, 4:49 AM MT, B): `AnyShape`: B `src/sim/rider/geometry.ts` l.58, H `bots/policy.ts` l.247, F `src/scenes/level/dev/ride.ts` l.17, J `tests/sim/boss/helpers.ts` l.320. `PickupKind`: B `src/sim/field/index.ts` l.233, F `tests/scenes/level/model.test.ts` l.302. A null weapon: C `burn.test.ts` l.47 and `mutation.test.ts` l.98, S1 `src/sound/signals.ts` l.100. `EVENT_TYPES`: S1 `count.test.ts` l.80 and `triggers.ts` l.5. S1's three lines are done in SOUND 6 cdd9dcfc, not landed (O219). Each owner says in its next mail that its lines are done. CONTRACT 3A 6ac00561 (A) is in trial t27; what it holds is not read by me | none |
| O275 | R26: a word for a signature's neutral ground (kind, shape, since, until; a state the picture changes by), read by the scene alone, written by the fight's owner. Today it stands in `fight.own['breaker.la2']`, which the scene does not read: Crossed Graft's seam is unseen | `kit/REQUESTS.md` R26; J's mail, received between 4:10 and 4:13 AM MT; ASKS rev 23, N4 | CONTRACT 4: ruled yes by the lead and ordered of the contract agent, 4:12 AM MT; A's word to J: CONTRACT 4's | plays |

### B rider_field_builder (10)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O6 | The Herald gives no shove while its stilts are planted wide: built in B INSIDE 178c0b73 (`onWideStilts` in `standOf` reads `state.boss.own['warlord.la7'].wide`: `rider_field_builder.md` l.15, r4; the manager's ruling BUILD-22, C.1) | `rider_field_builder.md` l.15 (r4) | the lead: trial t27 (listed by the lead, 4:49 AM MT; not landed): B INSIDE 178c0b73 | none |
| O8 | Two solids that touch make a corner the t21 hold does not close (0.00005 L inside): "it goes with B1", on walled maps | R l.59 | nothing (CONTRACT 3 is on main 4d7e88cd (S2, the class `wall`) and B1 WALLS with it; B's own order (O255)) | plays |
| O9 | B1 of the map: the pickups beyond the six, the mounts' differences, the fields of lands 2 to 8 | `work/PHASE-2-MAP.md` l.177 | nothing (DV15 is on main d8ad8b5b (`src/data/tables.json`: MEASURED)) | plays |
| O10 | One rise routine that takes its source, with `extra_try_used` in the run's state | `rider_field_builder.md` l.37 (r4); `src/sim/contract/README.md` l.451 (main) | nothing (CONTRACT 3 is on main 4d7e88cd and the routine 07f9217 is on main (MEASURED: an ancestor of main 4d7e88cd); the contract's names for it (`rise`, `run.extraTryUsed`, `stats.rises`, `rider.reviveSafetyUntil`, `revived.source`) are B's fill (section 2.5): "the stand-ins swapped for CONTRACT 3's names" is NOT DONE (R l.37, r4)) | M12 (M12.17) |
| O11 * | Skipped on main 4d7e88cd, 2 tests of `tests/sim/field/pickups.test.ts` (MEASURED in my run): "SKIPPED until the Courtyard's eight pillars are in the data ...: on a Walled Courtyard every breakable is laid in ..." and "SKIPPED until CONTRACT 3 carries a solid laid for a time ...". Both are on main now: `courtyardPillars` with DV16 (O256), the barriers with CONTRACT 3 (O12) | `tests/sim/field/pickups.test.ts` (main) | the lead: STATED by B's answer (received 5:21 AM MT): the skip at l.167 (the pillars) opens with B PILLARS 70cd7940, the one at l.189 (a solid laid for a time) with B BARRIERS e53c2fbb (pushed, not mailed: its whole run is going) | none |
| O12 | skip: a gem, a coin and a pickup dropped on a solid laid for a time are laid free of it | `tests/sim/field/pickups.test.ts` l.189 (agent/rider-field) | nothing (CONTRACT 3 is on main 4d7e88cd (S1): `raise`, `lower` and `state.field.barriers` are B's fill (README l.452)) | none |
| O190 | Rule 8's second and third measures of addendum 007 are "the boss's and the bed's" | R l.40 (r2) | boss_builder and contract_builder (the bed) | none |
| O255 | B1, next in its own order: the field's free places and breakables inside the walls; the Bridge's solids near the rails; the hold in a corner of two solids (O8) | R l.26, l.27 (r3) | nothing (its own order of work) | plays |
| O256 * | The Courtyard's eight pillars: laid on every Walled Courtyard level of every land (which levels those are: MEASURED by B from the plan's table "Map shape" in `src/data/plan-tables`) in B PILLARS 70cd7940, not on main. The gate line is read as O93's is (the ride of the levels counts every level as the blockout's; `kit/08-BUILD-ORDER.md` l.120), not said by B ("I do not own the blockout's level list") | `rider_field_builder.md` l.37 (r4); `tests/sim/field/pickups.test.ts` (main) | the lead: landing of B PILLARS 70cd7940 (holds main 4d7e88cd; mailed green or not: UNKNOWN to me) | plays |
| O268 * | CONTRACT 3: nothing under `src/sim/rider` reads `Hazard.effect`, `again` or `group` (MEASURED by D2 on trial/t24, `elites_builder.md` l.43, r4; MEASURED by me on main 4d7e88cd: section 2.5). README l.383 types them and no row of "What each owner fills" names their reader | `src/sim/contract/README.md` l.383, l.451 (main); `elites_builder.md` l.43 (r4) | nothing (ruled by the lead: B reads `Hazard.effect`, `again` and `group` as a line of its fill, and is ordered (the lead's mail of 5:17 AM MT); B names the rev B HAZARDS (its mail of 5:21 AM MT)) | plays |

### C weapons_builder (13)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O14 | WEAPONS 4 on main 4d7e88cd: one whole npm test, mailed when green (the lead, 4:49 AM MT). WEAPONS 49bd35d9 was not listed ("a test loosened"); WEAPONS 2 a9e62dad put the assertion back and added the fixed cases (received by the lead, 3:45 AM MT) | the lead's mails of 3:45 and 4:49 AM MT; `weapons_builder.md` l.5 to l.31 (r4) | nothing (C's next rev) | plays |
| O15 | A `.real.test.ts` for each of the four new fusions: whole (3c180de C's two, 778be87 the helper's two): STATED by C's mail of 3:29 AM MT | C's mail of 3:29 AM MT | the lead: landing of WEAPONS 4, once C mails it green (O14); 1a4aa38 and 49bd35d9 are not on main (MEASURED) | none |
| O16 | STAND-IN of the rules: the rear hoof point is the rider's place | R l.32 (r2); `src/sim/weapons/mutation.ts` (main) | rider_field_builder: `rider.rearHoof` is the rider's to write (README l.451, main); CONTRACT 3 is on main 4d7e88cd | none |
| O17 | STAND-IN of the rules: the further damage a mutation's Shock and Rot marks add to a weapon's hit is not charged to the ledgers: ended at 1a4aa38 (STATED by C's mail of 3:29 AM MT) | R l.32 (r2); C's mail of 3:29 AM MT | the lead: landing of WEAPONS 4, once C mails it green (O14); 1a4aa38 and 49bd35d9 are not on main (MEASURED) | none |
| O18 | STAND-IN of the rules: `mutation_cc_cap`'s push is held for each request, not as a sum over a second for each body: ended at 1a4aa38 (STATED by C's mail of 3:29 AM MT) | R l.32 (r2); C's mail of 3:29 AM MT | the lead: landing of WEAPONS 4, once C mails it green (O14); 1a4aa38 and 49bd35d9 are not on main (MEASURED) | none |
| O19 | STAND-IN of the rules: terrain clips nothing (a mutation's reach) | R l.32 (r2) | nothing (CONTRACT 3 is on main 4d7e88cd: "terrain's clip of a line's reach by `solidsOf`" (`weapons_builder.md` l.83, r4); the barriers in `solidsOf` are B's fill. Still no line of ASKS names it) | none |
| O20 | STAND-IN of the rules: Halo is paid after the weapons' own kill heals of the tick: ended at 1a4aa38 (STATED by C's mail of 3:29 AM MT) | R l.32 (r2); C's mail of 3:29 AM MT | the lead: landing of WEAPONS 4, once C mails it green (O14); 1a4aa38 and 49bd35d9 are not on main (MEASURED) | none |
| O21 | STAND-IN of the rules: the ledger of the combined per-kill weapon heals is kept in the Censer's own state; "a second such weapon needs it in the frame" | `src/sim/weapons/censer.ts` l.19 (main); C's mail of 3:29 AM MT | not owed: the owner's word (C's mail of 3:29 AM MT): owed only when a second healing weapon comes | none |
| O22 | `weaponFired` and its beats, `statusLaid`, `shockSpent`, `state.shapes`, `Enemy.shown`: written by no weapon file | R l.53 | nothing (CONTRACT 3 is on main 4d7e88cd; C's fill (README l.453): `state.shapes`, `build.own`, `weaponFired`, `statusLaid`, `enemyHit.shockSpent`, `Enemy.shown`, a null `weapon` in its two tests, `Barrier.stopsShots`. C's next rev is WEAPONS 4 (the lead, 4:49 AM MT)) | M10 |
| O23 | `plan_words.ts` onto the data's views: done at ef2a1630 (STATED by C's mail of 3:29 AM MT) | C's mail of 3:29 AM MT | the lead: landing of WEAPONS 4, once C mails it green (O14); 1a4aa38 and 49bd35d9 are not on main (MEASURED) | none |
| O24 | A reader of the Freeze in `frame.ts`: done at 77dd1f8 (STATED by C's mail of 3:29 AM MT) | C's mail of 3:29 AM MT | the lead: landing of WEAPONS 4, once C mails it green (O14); 1a4aa38 and 49bd35d9 are not on main (MEASURED) | none |
| O25 | Skipped by design, 1 test: "OWED: the real enemies note no departure yet ...", the arm for a tree whose enemies note no departure; on this tree they do (`enemiesNoteDepartures()` true) and the Pestilence test runs in its place | `tests/sim/weapons/blight_curse.real.test.ts` l.84 (main) | not owed: paid | none |
| O191 | `real_ride.ts` reads `own['marks']` of the ridden weapon as the Blight Curse's list of bodies; The Wild Hunt keeps its own marks under the same key in another shape, so its facts line prints a number that means nothing. Found by the helper, not mended: the file is C's | `weapons_helper.md` l.33 to l.35 (r2) | nothing (C's word) | none |

### C2 weapons_helper (2)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O26 | `weaponFired` is emitted by none of its weapon files | R l.65 | nothing (CONTRACT 3 is on main 4d7e88cd (W3); with O22) | M10 |
| O27 | Stormward's "snared spot": the foe that sprang the snare or the snare's own place (its pick stands in code) | R l.71 | the lead: a question with its pick | none |

### D enemies_builder (21)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O28 | ENEMIES 2 on main 4d7e88cd: merge, measure on DV16, take the 202 stand-ins out, mail it (the lead, 3:45 and 4:49 AM MT). ENEMIES 6ceeb2c0 (on DV15) came at 3:43 AM MT and was not listed | the lead's mails of 3:45 and 4:49 AM MT; `enemies_builder.md` l.67 to l.75 (r4) | nothing (D's next rev) | plays |
| O30 * | The seven land twists (Briar Snags, Lingering Bile's other carriers, Sand Ridges, Shatter Shards, Cinder Fall, Fae Glamour, Geometric Formation) and the Cantor's cardinal ray: not built | R l.38, l.124 | nothing (STATED by D's answer (received 5:20 AM MT), and by D2's (5:22 AM MT): all seven twists and the ray are D's and none is built. Five wait on nothing; Briar Snags and Sand Ridges wait on B's reads of `Hazard.effect` and `raise` (B HAZARDS, B BARRIERS); the Fae Glamour copy on a named size and CONTRACT 4. D2's hand lays only what its own cards name) | M9, plays |
| O31 | The four inherited giant moves (Giant Hook, Cut-in, Shield Shove, Ram): "J's" | R l.37, l.130 | boss_builder | M9, plays |
| O32 | Walls that stop a shot or clip a blast, a lane, a strip, a pool | R l.22, l.125 | nothing (CONTRACT 3 is on main 4d7e88cd (S2) and B1 WALLS lays the walls (MEASURED: an ancestor of main 4d7e88cd)) | none |
| O33 * | The pool: the way-out recheck at the lock; "A boss boundary cancels both"; "A regular reveal teaches one pool"; the land rule's other two carriers (Marsh Leech, Bloat Corpse) | R l.21 to l.24 | nothing (STATED by D's answer (received 5:20 AM MT): waits on nothing; not D's next (ENEMIES ACT, ordered by the lead at 5:17 AM MT, is first, then the rest of its row of CONTRACT 3)) | none |
| O34 * | The way-out rule ("safe gap", "open route", "visible free line"), the Charger's blind corner, the Crow Sweep's "safe crossing", the Summoner's "inner screen edge": not built | R l.125 to l.128 | nothing (STATED by D's answer (received 5:20 AM MT): waits on no word of the contract or the data; D writes the one reader of routes, and D2's EscapeGap reads it (O50)) | none |
| O35 * | The tougher tier's health classes; the Plunderer's escape gates and the gold-runner event clock: not built | R l.127 | nothing (STATED by D's answer (received 5:20 AM MT): the health classes wait on nothing; the Plunderer's escape gates on the landing of B PILLARS 70cd7940 (the field's gates); its burst on the data (no `burstWithin_L`, `enemies_builder.md` l.82)) | plays |
| O36 * | The Banner's group seeking, its octagon skin and refresh pulse: not built | R l.129 | nothing (STATED by D's answer (received 5:20 AM MT): the seeking and the pulse are D's and wait on nothing; the skin is the scene's stand-in (F)) | none |
| O37 | The Flier's orbit and the Burrower's 1.20 s travel cap: `flier_orbit_L` and `burrower_soil_travel_s` are in no setting; the Summoner's retreat distance | R l.42, l.97 to l.99, l.130 | nothing (`flier_orbit_L`, `burrower_soil_travel_s` and `summoner_retreat_inside_L` are named under `src/data` on main (MEASURED: DV16); D reads them by name in ENEMIES 2 (`enemies_builder.md` l.71, r4)) | none |
| O38 | 202 stand-in names (267 less 65: STATED by D): "the tables are to be taken out of the files (they are shadowed, not gone)" now that DV16 is on main | `enemies_builder.md` l.69 to l.72 (r4) | nothing (DV16 is on main; with ENEMIES 2 (O28)) | none |
| O39 | M9's plan side is a stand-in by the plan's mark terms until `attackCardLaysMark` is in the tree | R l.57 (r2) | nothing (DV15 is on main d8ad8b5b: m9 and `mark` switch to the data's view (R l.57, l.58, r2)) | M9 |
| O40 | A view of their own for the hands' cards (not `views.enemyAttacks`, which the old reader takes whole) | R l.40 | the data: asked 1:47 AM | none |
| O41 | STAND-IN of the rules: the first lesson beat of a role is kept in the director's own bag | `src/sim/enemies/index.ts` l.130; `src/sim/director/index.ts` l.54 (main) | not owed: the contract's word: "G4 stays in the director's bag" (README, "Words, and what was not cut", main) | none |
| O42 | STAND-IN of the rules: `SpawnRequest` holds no heading; the director writes a velocity on the spawn tick | `src/sim/enemies/index.ts` l.388; `src/sim/director/index.ts` l.506 (main) | nothing (CONTRACT 3 is on main 4d7e88cd (E1): `heading` is D's fill (README l.454)) | none |
| O43 | STAND-IN of the rules: the tick a ring landed and the bearing of its open gap are read from the director's bag | `src/sim/director/index.ts` l.76, l.484; `src/sim/enemies/index.ts` l.396 (main) | CONTRACT 4: D's word (mail of 2:48 AM MT, to my pick): no ask now, the bag stands until CONTRACT 4 | none |
| O44 | STAND-IN of the rules: `SpawnRequest` holds no timers; a body's timers are handed back in its own bag | `src/sim/director/index.ts` l.624 (main) | CONTRACT 4: D's word (mail of 2:48 AM MT, to my pick): no ask now, the bag stands until CONTRACT 4 | none |
| O192 * | A Sapper's blast on boss-owned bodies: not built. "Only familiar Swarmer pressure" of the event-only lesson (the beat alone is reserved). The rally's Graze raise on a hand-played body is built in ENEMIES 2 120d3fa2 (`tests/sim/enemies/rally-class.test.ts`), not on main | R l.56, l.59, l.60 (r2) | nothing (STATED by D's answer (received 5:20 AM MT): the blast waits on nothing; the Graze raise on the landing of ENEMIES 2) | none |
| O246 | Addendum 009: every reader of solids goes through `field.solidsNear` or `solidsOf(state)`; name the files, and any that reads `state.field.solids` bare | the lead's mails of 3:06 and 3:08 AM MT; `kit/addenda/009-a-lords-ring.md` (main 83c5599a) | nothing | none |
| O252 | A ride of LA1.6 throws at its first spawn: `The card "Back Kick, Plunderer" holds no s measure 0 in its field When` (`src/sim/enemies/bodies.ts`); the real enemies do not hold the bodies of LA1.6 or LA1.9 (MEASURED by J2, STATED to me) | `boss_roles_builder.md` l.53, l.54 (r3) | nothing (D's report does not name it: placed on D by the file the throw names) | plays |
| O296 | `hazardEnded.body` is optional in the contract: where the rules send none the sound hears nothing. E066 (a shot of the 8 shooters that missed; needs `hit: false` and `body`) and the ends of the loops B314, B358, B368 (`hazardEnded.owner`, key body and attack) stay silent. S1's ask of the owners who send `hazardEnded`: D; J and the lords | S1's mail of 5:00 AM MT, 2; `core_math_builder.md` l.81, l.82 (`agent/sound` cdd9dcfc) | nothing (D's fill of CONTRACT 3 (`hazardEnded` in place of its own events: README l.454); the same line for J, J2, L1 and L2, who send it for a boss's lasting thing) | M10 |
| O301 **new** | BUILD-24: a regular's strike unwarned. D's part: `Enemy.act` (ENEMIES ACT, ordered by the lead at 5:17 AM MT, D's first work: its answer) | BUILD-24 (the manager, 5:10 AM MT), as the lead's mail of 5:17 AM MT gives it; its text is in no file I can read | nothing (D's own; ordered) | UNKNOWN |

### D2 elites_builder (10)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O45 | The veteran trims (no Level 6 trim is built) | R l.52 | nothing (the trims are named apart in DV17 (O136); the rows of their numbers are D2's to mail to the data agent (`pipeline_builder.md` l.61, r4)) | none |
| O46 | Taking the table out of `reads.ts` | R l.73, l.74 (r2) | nothing (DV16 is on main: ELITES 2 reads `views.eliteBodies`, `strikeClasses`, `boxWide_L`, `boxDeep_L`; `namedReads` and `standIns` are gone on D2's local tree, not pushed (`elites_builder.md` l.29 to l.35, r4). ELITES 9870815 is mailed again on this main as ELITES 2 (the lead, 4:49 AM MT)) | none |
| O47 | Children out of a rally and the child form, pools, slow patches (and the beats `glyph`, `snag` that go with them; `cadence` once the beat is in the contract), the Sand Ridge, Ashen Finality | R l.75 to l.77 (r2); D2's mail of 2:47 AM MT | nothing (CONTRACT 3 is on main 4d7e88cd (E2, H5, H3, V2). MEASURED by D2 on trial/t24: nothing under `src/sim/rider` reads `Hazard.effect`, `again` or `group`, so "a slow patch laid live today would hurt" (`elites_builder.md` l.43, r4); who reads them is a row of its own (new, UNKNOWN)) | none |
| O48 | The Chime-Staff prop and the Fae Glamour copy | R l.55 | CONTRACT 4: E10 is no cut, E9 is for CONTRACT 4 (ASKS) | none |
| O49 | Clipping a lane or a shot at boundary walls (LR71) | R l.55 | nothing (CONTRACT 3 is on main 4d7e88cd (S2) and B1 WALLS lays the walls (MEASURED: an ancestor of main 4d7e88cd)) | none |
| O50 * | `Hand.died` (its one use is Ashen Finality, a Level 6 trim): not built. The EscapeGap: not built. Belly Belch's one-beat harm and the links that break as a regular leaves the rally's zone are on main (MEASURED: `src/sim/enemies/elites/play.ts` l.376 `host.unlink(e, out)` on 4d7e88cd; the Belch's line STATED by D2: `cards.ts` l.405) | R l.51, l.56 | enemies_builder for the EscapeGap (no module holds a reader of routes; D writes it with its way-out rule, O34); `Hand.died` waits on DV17 on main (the `finality*` keys; trial t27), then D2's own build after ELITES 3 (STATED by D2's answer, 5:22 AM MT) | none |
| O51 | The wiring of the elites | R l.56 | enemies_builder | plays |
| O194 | The Chime-Staff and the Glamour copy are things a weapon must strike, and their cards give no target size | R l.78 (r2) | the lead: the manager names the size (the lead's mail of 2:30 AM MT) | none |
| O258 | Sunburst Split-Orb's second class is in DV16 d79eb59 (`strikeClasses`: STATED by the data agent); the twelve box numbers: the mail does not name them | R l.91 (r3) | nothing (`strikeClasses` and `boxWide_L` are named under `src/data` on main (MEASURED: DV16); with ELITES 2 (O46)) | none |
| O305 **new** | BUILD-24: the Rally's gait | BUILD-24 (the manager, 5:10 AM MT), as the lead's mail of 5:17 AM MT gives it; its text is in no file I can read | nothing (D2's own (the lead names no other)) | UNKNOWN |

### E cards_chests_builder (7)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O52 | todo on main 4d7e88cd, 3 of `tests/sim/cards/relics.test.ts` (MEASURED in my run): relic_reliquary on Iron Snares, Rune Stones and Plague Mire, "owed when the weapon stands in src/sim/weapons/registry.ts" | `tests/sim/cards/relics.test.ts` (main) | weapons_builder (the three weapons: WEAPONS 4, O14) | none |
| O53 | A found weapon without a file is dealt and would throw at the pick | R l.70 | weapons_builder | plays |
| O54 | 40 skipped tests on its branch (8 of the fusions, 32 of the armoury) were never run; they start by themselves from the registry | R l.74 | weapons_builder | M1 |
| O56 | The cards' call at a Clear | ASKS C1 | nothing (CONTRACT 3 is on main 4d7e88cd (C1): `atClear` is E's fill; the field's call of it in `beginClear` is B's (README l.452, l.455)) | none |
| O195 * | Nothing in `src/` reads the reveal schedule (E1) to write `RunStart.loan` at Ride; `createState` leaves it null. "Who writes it at Ride is not the cards' (the run's start)" | R l.34 to l.36 (r2) | UNKNOWN: which owner writes the run's start: UNKNOWN | UNKNOWN |
| O196 | E3 (the reveal flag, the Armoury, the Store and Loadout sale, "Weapon revealed" on Results) and E5 (the buy) | R l.37, l.38 (r2) | scaffold_builder (the save) and screens_app_builder (the screens) | none |
| O294 | Skipped on main 4d7e88cd, 48 tests (MEASURED in my run): `armoury.real.test.ts` 32 (each of Cinder Hatchets, Pyre Nova, Rime Glaive, Iron Snares, Rune Stones, Storm Falcons, Saint's Ray, Plague Mire through the hand, twice, and through the chest, twice), `loan.real.test.ts` 8 (the same eight as the loan), `fusions.real.test.ts` 8 (Stormward Snares, Frostfire Maelstrom, The Wild Hunt, Cathedral of Dawn, two each). `it.skipIf`: a test runs "when its file stands in src/sim/weapons/registry.ts" and starts by itself then | `tests/sim/cards/armoury.real.test.ts` l.13, l.44; `loan.real.test.ts` l.283; `tests/sim/chests/fusions.real.test.ts` l.33 (main) | weapons_builder (the eight weapons of Phase 2 are not in the registry on main: WEAPONS 4, O14) | plays |

### F scene_builder (21)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O57 | The state of a body in the scene: its act and the tick it began (R7 of `kit/REQUESTS.md`) | `scene_builder.md` l.92 to l.98 (r4); `kit/REQUESTS.md` R7, R19 | enemies_builder writes `Enemy.act` (README l.454) and boss_builder `BossFight.pose` (J POSE, R19); F reads them in SCENE 18. MEASURED by F on trial/t24: nothing under `src/sim/boss/` writes `pose` or `act` (`scene_builder.md` l.94 to l.96, r4) | none |
| O58 | `setQuality` is called by nobody; `enter(pack)` is called by nobody | R l.102; sheets_builder.md l.66 | screens_app_builder (WORLD BOOT; `kit/REQUESTS.md` R8 on main d526c4b). `quality` itself is on the sink (SEAM 2) | none |
| O59 * | A going elite and an elite's place keep the old facing rule | R l.103 | enemies_builder: D's fill of `Enemy.facing`; "not in SCENE 18 (15d20b30); the scene still reckons a body's side itself and moves onto Enemy.facing the rev after D's fill is on main" (STATED by F's answer) | none |
| O60 | SCENE 18: the ring at the shown spot first (`BossFight.ringShown`: the lead, 4:49 AM MT, B), then the lead's list of 4:31 AM MT and R46, R47; the floors' wiring is in SCENE 17 5a7c428f (trial t27) | the lead's mail of 4:49 AM MT; `scene_builder.md` l.6, l.90 to l.111 (r4) | nothing (F's next rev; J writes `ringShown` and `ringShownOff` (J POSE)) | plays |
| O62 | F1 of the map: a stand-in by code for every hazard form, weapon and fusion, pickup, mount, mutation stage; a test that every drawn id has a part | `work/PHASE-2-MAP.md` l.184 | nothing (CONTRACT 3 is on main 4d7e88cd (H1, H7, W1): the rows `part` and `child` of the form table are laid empty with the cut (README l.457)) | parts, plays |
| O198 | No prop sounds in a real run: nobody lays a sounding prop, so nobody calls `setPropSource`. Its pick: a query registered in `src/world/index.ts` | R l.92 to l.95 (r2) | sheets_builder (`src/world/index.ts`) and the painter that lays the prop | M10 |
| O199 | `pos` on `riderHit`, for a hit a mark or a shot dealt (R9's "or from the hit's place") | R l.96, l.97 (r2) | CONTRACT 4: not in ASKS rev 20 (MEASURED by search); an ask after 2:55 AM MT is CONTRACT 4's (the lead, 2:35 AM MT) | none |
| O200 | The burst beside a painted death: two painters meet there (Q3's death, Q7's burst); the scene lists both and judges nothing | R l.98, l.99 (r2); `bodies_builder.md` l.51 (r2) | bodies_builder and effects_painter, or the lead (the bodies' pick: no burst over a painted death) | none |
| O201 | The test `unsent('scene', sent)` of the 81 cues | `core_math_builder.md` l.79 (r2) | nothing (SOUND 3 is on main d8ad8b5b) | M10 |
| O244 | Addendum 009: rule 3's show is on main with SCENE 16 (e9232ca: MEASURED). Rule 5 (a decal outside the rim not drawn inside a lord's locked ring) is not built: "this corrects my SCENE 16 mail"; to build it the ground's item must carry the lord's locked ring and the scene must tell a lord's fight by `BossFight.role` | `scene_builder.md` l.99 to l.107 (r4) | lords_builder (`fight.role = 'lord'` is written in L1's scratch for rev 9, `lords_builder.md` l.23 to l.25, r4), and the lead's leave for the doc line (F's pick) | none |
| O271 | R20: a dead giant or boss stays listed for its hitstop and fall: in SCENE 17 5a7c428f, on a stand-in of `lord_death_s` until R21's numbers are in the data; R12's damage number over a painted body is in SCENE 17 too | `kit/REQUESTS.md` R20, R12; `scene_builder.md` l.6 (r4) | the lead: trial t27 (listed by the lead, 4:49 AM MT; not landed): SCENE 17 5a7c428f; then the three times of DV17 (R21) | none |
| O272 | R22: the rider's item carries `sinceBefore` (the second pop of the flip) | `kit/REQUESTS.md` R22 | nothing (ordered for SCENE 18, Dec 3, 4:06 AM MT) | none |
| O274 | R24: the scene lists each of CONTRACT 3's `state.shapes` as an item of its own kind (x, y, size, angle, arc, t, look, form), kept a short named time after `until`; the three starters' painters of FX 5 read it and are in no `installEffects()` until then | `kit/REQUESTS.md` R24; `effects_painter.md` l.9, l.10 (r4) | nothing (SCENE 18; C writes `state.shapes` (O22)) | plays |
| O276 | R27: a word in a `warning` item's look that tells an event's mark from a boss call's entry mark | `kit/REQUESTS.md` R27 | nothing (ordered for SCENE 18, Dec 3, 4:31 AM MT) | none |
| O277 | R30: the live settings `highlight_enemy_attacks` and `danger_mark_palette` reach the painters on the sink | `kit/REQUESTS.md` R30 | nothing (ordered for SCENE 18, with the app (as R14): Dec 3, 4:31 AM MT) | none |
| O279 | R32, R33, R35: three words owed in the scene's report: is `DYNAMIC_SHAPES_KEPT` a budget of the scene's; that no grade dims the rows `hazard`, `warning`, `arena`, `ring`; what the camera keeps in the window in a fight (a lane longer than the window leaves it; if the plan has no line it goes to the manager) | `kit/REQUESTS.md` R32, R33, R35 | nothing (ordered with SCENE 18, Dec 3, 4:31 AM MT) | none |
| O281 | R36: the gold cue of an elite that leaves, as a row or a look of its own | `kit/REQUESTS.md` R36 | nothing (ordered for SCENE 18, with the elites agent: Dec 3, 4:31 AM MT) | none |
| O283 | R38, R39: a row `health` for an enemy's health mark (the painter is written and tested in MARKS 3, registered nowhere), and a number's `size2` over the painted track (`healthTopL(radius)` is exported for it by `src/world/marks/index.ts`) | `kit/REQUESTS.md` R38, R39; `marks_painter.md` l.10 to l.13, l.136, l.137 (r4) | nothing (ordered for SCENE 18, Dec 3, 4:31 AM MT) | none |
| O288 | R45: the Hart's pale arrow at the inside end is drawn by nobody; the signature keeps the two middles in `fight.own['runner.la2']` | `kit/REQUESTS.md` R45 | contract_builder (R26, a word for what the scene may read of a signature: CONTRACT 4), then SCENE 18 | none |
| O289 | R46, R47: an elite's item says it is a veteran (`FLAG.veteran`; CONTRACT 3 has `eliteArrived.veteran?`), and the screen's width in device px on the sink beside `pixelL` | `kit/REQUESTS.md` R46, R47 | nothing (ordered for SCENE 18, Dec 3, 4:38 AM MT) | none |
| O302 **new** | BUILD-24: a regular's strike unwarned. F's part: the stand-in's wind-up | BUILD-24 (the manager, 5:10 AM MT), as the lead's mail of 5:17 AM MT gives it; its text is in no file I can read | enemies_builder: D's `Enemy.act` (ENEMIES ACT) | UNKNOWN |

### G screens_app_builder (17)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O64 | The road past Loadout, the five run screens' wiring, the save's three calls, the packs' door, the mapper's two asks: "after T21 LANDED, as ordered" | R l.46 to l.49 (r3); G's mail received between 3:26 and 3:27 AM MT ("stay open on my side") | nothing (BATCH 1 landed: the save is on main (`src/app/save`, 13 files: MEASURED); the packs are not (no `src/packs`, no `src/app/doorways` on d8ad8b5b: MEASURED)) | plays, M11, M13 |
| O65 | The Settings: rows are bound in WORLD BOOT 2 (not on main). NOT DONE by G's own list: the Text size row at 125 % and 150 % stands out of the list's sight on the wide window; a slider is set by a tap, not a drag; the Settings from Pause, the Save group's rows and the packs' restore row are not wired | `screens_app_builder.md` l.34, l.35 (r4) | nothing (T21 landed) | plays |
| O66 | remap_keys: the binder is on `agent/screens-2` b184730 ("the binder lays a view's keys, the prompt of the slot that listens and a swap's marks": STATED by the commit's subject); in G's tree it is "carried, not bound, not on the road; the two caps' marks are not drawn yet" (R l.47, r3) | R l.47 (r3); `agent/screens-2` b184730 | nothing (G's road: "remap_keys is not on the road (no row opens it; no key is heard)" (`screens_app_builder.md` l.36, r4)) | M7 |
| O67 | The layouts of fusion, land_rules, post_revive, revive_prompt: MEASURED, carried on `agent/screens` 1f5ec825, `agent/screens-2` 90f58441 and `agent/screens-3` bbdca671 (48, 84, 12 and 12 files under `src/ui/layouts/`, as many as `research/round7/compose/layouts/` names on main for each); none is on main 4d7e88cd | `src/ui/layouts/` on the three branches (`git ls-tree`) | the lead: landing of the door and the screens' revs (WORLD BOOT 3) | plays, M7 |
| O68 | A list that scrolls sideways does not scroll (the World map's lands, the Store's stock) | R l.46 | nothing | plays |
| O69 | G2's asks 1, 2, 4 and the prober's (a `line` piece not drawn; a `free` box and a pill not sized to their words; no live open of a menu screen from outside; a `dim` with its own box laid over the whole window) | R l.47 | nothing | none |
| O71 | M8 runs in the three reference windows only until the data names LR515 (g)'s numbers | R l.49 | nothing (DV15 is on main d8ad8b5b) | M8 |
| O72 | Turn left and Turn right take the press and turn nothing on loadout, outfitter, stable and store (MEASURED by G, R l.41, r3). G2: "Turn left and right on the Store, the Outfitter and the Stable: a field of the view, stepped by the press", de4a56f on `agent/screens-2` (STATED by the commit's subject) | R l.41 (r3); `agent/screens-2` de4a56f | screens_helper_2 (built on its branch; the Loadout's is not named), then G's merge | none |
| O73 | No screen sends an `app.*` signal to the sound; the app does not make the engine (no tap, no cover, `audio_mute_background` not read); `src/app/core.ts` still counts with `src/sound/cues.ts` | core_math_builder.md l.176 to l.178 | nothing (T21 landed) | M10, M12 (M12.9) |
| O74 | Skipped in a sparse clone, 1 test: "every copy equals its source in research/round7/compose/layouts" | `tests/ui/carry.test.ts` l.34 (main) | not owed: the clone (`research/` not checked out) | none |
| O202 | The test `unsent('app', sent)` of the 81 cues | `core_math_builder.md` l.79 (r2) | nothing (SOUND 3 is on main d8ad8b5b (with O73)) | M10 |
| O205 | `run.evolve.recipe`, the second user of `{base_weapon}`, is named by no file of `src/ui` or `src/app` | G's mail; `src/ui/binders/evolution.ts` l.26 | not owed: the owner's word (G's mail, received between 3:26 and 3:27 AM MT): no composed file bears `run.evolve.recipe` (MEASURED by G: `rg -l` over `src/ui/layouts`, 0 files); not owed by the screens until a composed moment bears the key | M7 |
| O206 | `{pack}` (`menu.packs.added`, `.removed`), with K1: the keys are named and filled in `src/packs` (`owned.ts` l.15, l.16, l.62: STATED by K1), and no screen outside the pack pages takes the notices until the door on Main is wired | K1's mail of 2:40 AM MT; `tools_builder.md` l.27 to l.30 (r2) | nothing (the door on Main is O64) | M7, M13 |
| O207 | compose.ts tells the painter no part: the rect item of an element with a `part` is to gain `piece: { part, state, pt }` (asked by G3 at 2:29 AM MT); until then every screen is the stand-in | `screens_helper_3.md` l.45 to l.48 (r2) | nothing | none |
| O265 | WORLD BOOT 3 on main 4d7e88cd (G's two mends and G3's two), one whole npm test, mailed when green; behind it, in the trial after: G3's C.4 d9d8ec42 and G2's SCREEN ROAD 2 (the lead, 4:49 AM MT). Trial t25 was stopped on `tests/packs/states.test.ts`, `packs_card_opens_page_only`: "the door's rev against PACKS" (the lead, 4:17 AM MT). MEASURED: `agent/screens` 1f5ec825 holds 1f6cef35, not 4d7e88cd | the lead's mails of 4:17 and 4:49 AM MT; `screens_app_builder.md` l.5 to l.41 (r4) | nothing (G's next rev; "the look sample waits on" the door (the lead, 3:45 AM MT)) | plays |
| O287 | R43: Level Select opens the World Map (the app opens the Land view today), and the app is wired to G2's reducers of Main, the Title, the Land view and the Loadout; `tests/app/flow.test.ts` l.492 is G's to move. With R42: the app writes `account.doors` | `kit/REQUESTS.md` R43, R42; `screens_helper_2.md` l.125 to l.127 (r4) | nothing (ordered Dec 3, 4:25 AM MT) | plays |
| O291 | BUILD-22, C.5: `src/ui/binders/level_up.ts` l.210 to l.220 (lines set smaller until they hold) stays as a STAND-IN only, held by name in the test's list, cured by building what a hand gives up in the order of `level_up/RULES.md` l.70. Owed, one line: on which cards, shapes and Text sizes the lines are set smaller today. G's report names neither | the lead's mail of 3:45 AM MT, C (the manager's mail BUILD-22), point 5 | nothing | M7 |

### G2 screens_helper_2 (13)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O70 * | G2's ask 5, faults of two composed files (the refund's wallet above the dim; the Upgrades' "nothing to refund" line) | R l.48 | nothing (ruled by the lead: G2 owns the composer (`research/round7/compose`) and its composed files from 5:17 AM MT; a mended or a new composed file is named "not approved" in its name until Brandon has seen it (the lead asks the manager whether that stands) (the lead's mail of 5:17 AM MT). The row was G's until this rev) | none |
| O75 | A still of a view after a press (`openLive`) | R l.32 | screens_app_builder (the road) | none |
| O76 * | `turn_left`, `turn_right`: the step is read from the plan by name (`reduce_motion_plinth_snap_deg`; the binding row of GAME-PLAN-settings.md); the Store lays its composed stand-in `PLACEHOLDER TURNED`. NOT DONE: the Outfitter and the Stable have no composed moment of a turn; the arrows are not drawn on the Store's weapons tab; the art of a turned figure is owed | `screens_helper_2.md` l.213 to l.238 (r4) | nothing (ruled by the lead: G2 owns the composer (`research/round7/compose`) and its composed files from 5:17 AM MT; a mended or a new composed file is named "not approved" in its name until Brandon has seen it (the lead asks the manager whether that stands) (the lead's mail of 5:17 AM MT)) | none |
| O77 | Boxes that follow a word's width stay the file's (the name pill, the BUY word and price, the wallet plate) | R l.237 | screens_app_builder (ask 2) | M7 |
| O78 | Stand-ins in the binders: a row's lock and a mount's land read from the catalogue's "Opened by" cell; the mutations' lines | R l.266, l.344 to l.356 | nothing (DV15 is on main d8ad8b5b (`dataTable`)) | none |
| O79 * | Six faults of composed files seen at 125% and 150% (ATTACK SPEED on the row's edge, a title's rule through its letters, plaques cut, a cream bar, pips not seen) | R l.151 to l.163 | nothing (ruled by the lead: G2 owns the composer (`research/round7/compose`) and its composed files from 5:17 AM MT; a mended or a new composed file is named "not approved" in its name until Brandon has seen it (the lead asks the manager whether that stands) (the lead's mail of 5:17 AM MT)) | M7 |
| O80 | Every well, medallion and painting is a stand-in box or ring (`art/cache` is not in the repo) | R l.164 | not owed: a stand-in is the state this gate asks | none |
| O83 * | A keyboard on an iPad or a touch on the computer has no composed plate | R l.130 | nothing (ruled by the lead: G2 owns the composer (`research/round7/compose`) and its composed files from 5:17 AM MT; a mended or a new composed file is named "not approved" in its name until Brandon has seen it (the lead asks the manager whether that stands) (the lead's mail of 5:17 AM MT). The row was G3's until this rev) | none |
| O86 * | Codex details are composed for three Armoury entries and four Bestiary bodies only; `show` throws for an entry not met | R l.137 | nothing (ruled by the lead: G2 owns the composer (`research/round7/compose`) and its composed files from 5:17 AM MT; a mended or a new composed file is named "not approved" in its name until Brandon has seen it (the lead asks the manager whether that stands) (the lead's mail of 5:17 AM MT). The row was G3's until this rev) | plays |
| O88 * | The storage banner on Main and the other-tab notice on Title have no composed moment | R l.144 | nothing (ruled by the lead: G2 owns the composer (`research/round7/compose`) and its composed files from 5:17 AM MT; a mended or a new composed file is named "not approved" in its name until Brandon has seen it (the lead asks the manager whether that stands) (the lead's mail of 5:17 AM MT). The row was G3's until this rev) | M11 |
| O208 | The save's `Account` type in `g2/account.ts`: "I swap when it lands" | R l.100 to l.103 (r2) | nothing (SAVES 6b0ae3f7 is on main d8ad8b5b) | M11 |
| O209 | Flashing under Reduce Motion: who sets Flashing to Reduced when Reduce Motion goes active, a second value of the save or the effect (its Q2) | R l.104, l.109 (r2) | screens_app_builder (the app sets the value): G2's pick stands and goes to the manager as one line (the lead, 3:45 AM MT, D) | none |
| O285 | R41: with packs on, the Settings binder takes its layout from the packs' seam `settingsLayout(where, family, textPct)`. The seam is built (985b1a4d, K1); "G2: yes, 4:28 AM MT"; G2's cut 3 (the Save group's restore row) "waits for agent/packs on main": it is | `kit/REQUESTS.md` R41; `sandbox_prober.md` l.5 to l.27 (r4); `screens_helper_2.md` l.128 (r4) | nothing (PACKS dfeb0609 is on main; the seam's rev is K1's next) | M13 |

### G3 screens_helper_3 (8)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O81 | Six of ten teach_captions moments have no file carried (`teach_first_boss_alt`, `teach_first_chest_reveal`, `teach_second_hand`, the three other ride plates) | R l.122 | screens_app_builder (CARRY.json) | plays |
| O82 | The lessons on a live run: the plate laid over `level_up` and `chest`, and the marking in the save, are not wired | R l.126 | screens_app_builder (`src/app`) | plays, M11 |
| O84 | `Stats.firstSteerTick` (its PICK 10 goes then) | R l.132 | rider_field_builder: `stats.firstSteerTick` is the rider's to write (README l.451); CONTRACT 3 is on main 4d7e88cd | none |
| O85 | A binder cannot reach a sibling moment's file (codex_achievements' sideways panel): pick, `BindContext` gives a sibling lookup | R l.134 | screens_app_builder | none |
| O87 * | The 7 lords' lore in the Bestiary. `nameOf` knows the land codes (STATED by G3: MEASURED on 468fd424, which holds main 4d7e88cd; `src/ui/words.ts` is no file of G3); a body's lore is read from the data since C.4 (`codex_bestiary.ts` `loreOf`) | R l.140, l.141 | the lead: landing of DV17 d30a6ea3 (`views.bestiaryLore(id)`; trial t27), then G3's line (STATED by G3's answer, 5:24 AM MT) | M7 |
| O210 | The painter's next: a hollow frame's floor cropped under the frame, the inner shadow, an element's `icon` by a `piece` row; every picture is loaded at the site's start, not by screen | R l.51 to l.54 (r2) | kit_builder (the pack; KIT 1) and screens_app_builder (compose's `piece`) | none |
| O267 | The land rule's caption and the post-revive screen show only when the app passes `ui.landRuleMetAt` and `ui.reviveSafetyUntil` (`src/ui/binders/land_rules.ts`, `post_revive.ts`); G3 asked both as CONTRACT 4's. MEASURED: both are in the cut of CONTRACT 3 83b27c6f (`events.ts` l.201 `landRuleMet`, ASKS G1; `types.ts` l.306 `rider.reviveSafetyUntil`, ASKS R5), and not on main fa0ae7a1 | G3's mail, received between 3:30 and 3:31 AM MT; `src/sim/contract/events.ts` l.201, `types.ts` l.306 (`agent/contract-3` 83b27c6f) | enemies_builder (the director sends `landRuleMet`, README l.454) and rider_field_builder (`rider.reviveSafetyUntil`, l.451); CONTRACT 3 is on main 4d7e88cd | none |
| O292 | BUILD-22, C.4: each Codex entry's box takes the height its words need and the pane scrolls: built as C.4 cc1863d4, d9d8ec42 on `agent/screens-3` (`screens_helper_3.md` l.52, r4). What the rules cannot grow goes to the lead by name; owed, one line: what a player sees today where the words do not fit | the lead's mail of 3:45 AM MT, C (the manager's mail BUILD-22), point 4; the lead's mail of 4:49 AM MT, C | the lead: the trial after t27, behind WORLD BOOT 3 | M7 |

### H riders_builder (9)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O89 | RIDE: done twice (RIDE DV15 32cbfb28c, RIDE T22 d3d7e8e4b: STATED by H's mail of 3:50 AM MT) and not landed alone, and ridden in a scratch on trial/t24 (`riders_builder.md` l.6 to l.45, r4). Now: ride once on trial/t27 when the lead names it (it holds DV17 and B INSIDE): the table, the three replays, `replays/README.md`, with the six no-upgrades rides beside their lines of today (owed to the manager) | H's mail of 3:50 AM MT; the lead's mail of 4:49 AM MT, C | the lead: the lead names trial/t27; then H rides once | M4, M5 |
| O90 | `npm run bots` prints M10 from the levels' record and fails on a cue outside the list; `bots/command.ts` calls `readTargetsMore`; `bots/index.ts` and the README name the ride: done in f43200b00 on `agent/riders` (STATED by H's mail of 3:50 AM MT: exit 0, 160 fired, 193 not reached, 0 outside). MEASURED: f43200b00 is not on main | H's mail of 3:50 AM MT | the lead: landing, with the RIDE (O89) | M10 |
| O92 | The kept-alive rider through the contract (a stand-in rides until then) | R l.114 | nothing (CONTRACT 3 is on main 4d7e88cd (R11): `keptAlive` in a ride is H's (README l.459; H's mail of 3:50 AM MT: "RunStart.keptAlive in place of my stand-in"); the rider's read of it is B's (l.451)) | M5 |
| O93 | 79 of 80 levels are `not built` in the ride of the levels: "the ride can only say so" | R l.115 | the lead: the landings of the modules (bosses, lords, enemies, weapons) | plays |
| O94 | Addendum 007's rule 9: rule 1 alone is measured on DV15's data by the table's riders (the giant killed in 15 of 20 runs with no upgrades, 20 of 20 with all: STATED); the seconds shut in are NOT DONE, "the riders have no measure of a pocket"; which six rides rule 9 means is still UNKNOWN | R l.28 to l.31; the lead's mail of 3:15 AM MT | the lead: the ride on trial/t27 (O89); BUILD-22, C.7: the gate's riders on LA1.1 with the slide on are in the report (`riders_builder.md` l.51, r4) | M4, M5 |
| O95 * | 300 seeds; `--model-way` rows on real modules; the rider who skips the Revive; the frames half of determinism | R l.119 | nothing (STATED by H's answer (received 5:22 AM MT), my pick standing: 300 seeds waits on machine time alone (M5); `--model-way` on real modules on the modules' landings (O93; M5); the rider who skips the Revive on nothing, owed to no measure (a `reported` row, `bots/bands.ts` l.112). The frames half of determinism: "UNKNOWN to me (never run here), I's to say") | M4, M5 |
| O96 * | The riders' counts by row (phone, iPad) and an event level in the ride | `work/PHASE-2-MAP.md` l.190 (H2); tools_builder.md l.162 | the lead: landing of the RIDE (O89). STATED by T1's answer (5:25 AM MT): the gate's M6 reads `caps` of every riders' record (`tools/gate.mjs` l.687, l.726; `readM6` in `tools/lib/gate2.mjs` l.349) and reads NOT BUILT while no record carries it. STATED by H: the record's caps are always six (`riders_builder.md` l.245) | M6 |
| O211 | `bots/out/levels.md` is stale (the table of 8c7da2501, before t21); `node bots/run.mjs --check` was not run on the tree | R l.38, l.39 (r2) | nothing ("made again next") | plays |
| O247 | Addendum 009: every reader of solids of the riders goes through the one reader, so a cleared prop stops no rider's steer; name the files | the lead's mails of 3:06 and 3:08 AM MT; `kit/addenda/009-a-lords-ring.md` (main 83c5599a) | nothing | none |

### I capture_replay_builder (4)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O97 | 0 of 70 views of the judged list are set | R l.22; the lead's mail of 3:15 AM MT | riders_builder (RIDE T22 on main: "set `sample` and `game` once RIDE T22 is on main", the lead, 3:15 AM MT) | judged |
| O98 | A set view breaks the build: `src/core/config.mjs` l.138 to l.142 holds a view's `level` as a path of the repo; its pick is one line of the file's owner | R l.40 | the lead: a question with its pick; the file's owner is not named | judged, M1 |
| O101 | The film's row | R l.35 | the lead: the film addendum | judged |
| O102 | No test rides a level for the setter | R l.44; I's mail of 2:44 AM MT | not owed: the owner's word (I's mail of 2:44 AM MT): no gate line owes it, and a ride is about 95 s a window; my pick of its two: by choice | none |

### J boss_builder (10)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O106 | Rule 5 (the walled fields) and rule 7 on a walled field: the state holds no map wall | R l.74 to l.78 | nothing (CONTRACT 3 is on main 4d7e88cd (S2) and B1 WALLS lays the walls (MEASURED: an ancestor of main 4d7e88cd)) | plays |
| O107 * | Rule 8's last line for the Runner's ring: "When one is built, measure its locks as here and mail the manager the reading in one line": not done by anybody J knows of. The ring's wall is placed by J's `lockSpot` with the role's own radius (`src/sim/boss/index.ts` l.2110, l.2111: STATED by J, read not run); its two gates are J2's; a lord's ring is L1's | R l.79 | boss_roles_builder: J's pick is that J2 measures (the Runner is J2's role, `tests/sim/boss/runner-la1.test.ts`); J2 has not said (STATED by J's answer, 5:23 AM MT) | none |
| O108 | Rule 9's first three measures (the six rides; the locks with no spot free; the walled fields' cases) | R l.80; the lead's mail of 3:15 AM MT | riders_builder (RIDE T22, O89) | none |
| O109 | J1 of the map, J's part: BOSSES P2 947cdebb is on main with T26 (MEASURED); BOSSES P3 c1777721 is in trial t27. "The 109 fights that play a role's plain kit: stands; named to Brandon as a fact" (the lead, 3:45 AM MT). Next: J POSE (R19: `BossFight.pose`, `Enemy.act`, `fight.role`) and the shown spot's two fields | the lead's mails of 3:45 and 4:49 AM MT | the lead: trial t27 (listed by the lead, 4:49 AM MT; not landed): BOSSES P3 c1777721; J POSE is J's next (a row of its own) | plays, M9 |
| O110 * | The signatures of the Breakers of lands 4, 5, 7 and 8: not built (data names asked of the pipeline; land 7 needs `field.raise`, land 8 a rolling solid), and land 2's seam on neutral ground (N4, O275). Built: B4, the Twin Charge (`tests/sim/boss/twin.test.ts`, in c1777721, trial t27); the signatures of land 2 (in c1777721), lands 3 and 6 (in J POSE ae17e97c) | `work/PHASE-2-MAP.md` (J1) | pipeline_builder (the data names) and rider_field_builder (`field.raise`, B BARRIERS); STATED by J's answer, 5:23 AM MT | plays |
| O187 * | M9 over J's own cards (the boss cards its folder plays): no top block of J names a test of a ground mark for them. The row held all four owners until this rev; J2's, L1's and L2's are rows of their own now | enemies_builder.md l.25 to l.38 | nothing (ruled by the lead: each owner writes M9 for its own cards in a file of its own folder; D's `m9.test.ts` stays D's (the lead's mail of 5:17 AM MT)) | M9 |
| O245 | Addendum 009: J's lines were "STATED, not run" in its report (`boss_builder.md` on `agent/boss` 401f451). J OVER is on main with T23; no newer block of J's report names them run (not searched beyond the top block) | R l.101 (r3) | nothing (J OVER landed; the lines are J's to run) | none |
| O266 | Skipped by design, 2 tests: the halves for the switch off of `ringspot.test.ts` and `ringshown.test.ts` (`it.runIf(!RING_SLIDES_OFF_PROPS)`); the switch is on on 4d7e88cd (MEASURED: both are skipped in my run) | `tests/sim/boss/ringspot.test.ts` l.113; `tests/sim/boss/ringshown.test.ts` l.42 (main) | not owed: by design, while the switch is on | none |
| O270 | J POSE (R19): the boss writes `BossFight.pose`, `Enemy.act` and `fight.role`, and `BossFight.ringShown` and `ringShownOff` beside `fight.own`'s two (the same numbers, until the lead says); B's camera reads the contract's field first; F draws the ring there in SCENE 18 | `kit/REQUESTS.md` R19; the lead's mail of 4:49 AM MT, B and C | nothing (J's next rev on this main) | plays |
| O290 | BUILD-22, C.1: the two riders at the giant with the switch on and off are in the report (J BED on B INSIDE, 4:48 AM MT). NOT DONE: "the six no-upgrades rides beside their lines of today"; the second fight was reached by one rider only | the lead's mail of 3:45 AM MT, C (the manager's mail BUILD-22); `boss_builder.md` l.3, l.58, l.59 (r4) | riders_builder (the six rides are ridden once on trial/t27: the lead, 4:49 AM MT, C) | none |

### J2 boss_roles_builder (15)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O111 | The standard as a body a weapon can hit: built, STANDARD r1 cd02eaf (`role.ts` `addPart`, `PART_FORM`; 18 tests; the two sizes by the manager's ruling BUILD-21). The part's form is `event` until `part` exists (J2's mail of 3:06 AM MT); the form `part` is in the cut 83b27c6f (MEASURED) | `boss_roles_builder.md` l.23 to l.47 (r3); J2's mail of 3:06 AM MT | nothing (STANDARD cd02eaf is on main (MEASURED: an ancestor of main 4d7e88cd); `PART_FORM` moves to the form `part` now that CONTRACT 3 is on main 4d7e88cd (the boss's fill, README l.456)) | none |
| O112 | todo: guards inside the banner's radius take less damage | R l.129; `tests/sim/boss/warlord.test.ts` l.600 (agent/boss-2) | enemies_builder: `Enemy.takenMult` is the enemies' to read (README l.454); CONTRACT 3 is on main 4d7e88cd. The radius: `warchief.standard_radius_*` is ruled out (`pipeline_builder.md` l.65, r4); which name the banner's radius has is not read by me | none |
| O113 | todo: a hasted guard moves one speed step faster | `tests/sim/boss/warlord.test.ts` l.601 | enemies_builder: `Enemy.rallyUntil` is the enemies' to read (README l.454); CONTRACT 3 is on main 4d7e88cd | none |
| O114 | todo: guards hold their attacks in the Warlord's tells | `tests/sim/boss/warlord.test.ts` l.602 | enemies_builder: `Enemy.holdAttackUntil` is the enemies' to read (README l.454); CONTRACT 3 is on main 4d7e88cd | none |
| O115 | todo on main 4d7e88cd (MEASURED in my run): "hangs back at Slow, keeping its distance from the rider (l.477): waits for the data to name warlord.keep_L" | `tests/sim/boss/warlord.test.ts` (main) | nothing (`warlord.keep_L` is named under `src/data` on main (MEASURED: DV16)) | none |
| O118 | todo: the gate unbars and the Runner that got away is taken out, the ring paid | `tests/sim/boss/runner.test.ts` l.696 | nothing (CONTRACT 3 is on main 4d7e88cd (B5, B6): `bossEscaped`, `ring.gates` and `escapeLeft` are the boss's fill (README l.456)) | plays |
| O119 | todo: the Runner steers round a solid block to the gate | `tests/sim/boss/runner.test.ts` l.697 | rider_field_builder: `raise` and the barriers in `solidsNear` (README l.452); CONTRACT 3 is on main 4d7e88cd | none |
| O120 * | todo, twice on main 4d7e88cd (MEASURED in my run): "touching any number of caltrop patches is one Graze at most once a second, on one shared clock ...: waits for the contract to carry lingering ground's clock" in `runner.test.ts` l.925 and in `marksman.test.ts` (card M3, Fall Back) | `tests/sim/boss/runner.test.ts` l.925, `tests/sim/boss/marksman.test.ts` (main) | rider_field_builder: the rider's read of `Hazard.again` and `group` (O268, ruled B's by the lead's mail of 5:17 AM MT); then J2 makes the two todo tests | none |
| O121 | The picture of the trail, the standard's bar and the block's crash | R l.131 | scene_builder | none |
| O122 | The signatures of lands 2 to 8 (J3 of the map): they have their seats now. SIGNS A (E): LA3 34b3e87 dropped from t24 for a report conflict and owed again as SIGNS A LA3 1; LA4 and LA5 b8f57a70 in t27. SIGNS B (V1): LA6 and LA7 (6d4e3c0, left out of t26), LA8 3a312ca1 in t27 | the lead's mails of 3:45, 4:17 and 4:49 AM MT | cards_chests_builder (SIGNS A) and scaffold_builder (SIGNS B); the seams are J2's (`boss_roles_builder.md` l.5 to l.31, r4) | plays |
| O213 | The Marksman: MARKSMAN 4e5128c is on main with T26 (MEASURED). The Bombardier: BOMBARDIER 1ea6a8e2 on `agent/boss-2` (the lead's list for t27) | the lead's mail of 4:49 AM MT | the lead: trial t27 (listed by the lead, 4:49 AM MT; not landed): BOMBARDIER 1ea6a8e2 | plays, M9 |
| O251 | No played fight of the Warchief's own level: the frame calls no role (its `warning` throws for a fight that is neither the Giant Swarmer's nor the Breaker's), so `warlord-ride.ts` rides LA1.1 | `boss_roles_builder.md` l.48 to l.56 (r3) | nothing (BOSSES P2 947cdebb (the frame for J2's roles: O109) is on main (MEASURED); "the Warchief's two sizes are owed again when a fight of its own level plays" (the lead, 3:45 AM MT, C.7)) | plays |
| O295 | Skipped by design, 8 tests of `tests/sim/boss/warlord-ride.test.ts` (MEASURED in my run): "the measure: plain or strong", four riders each, "from the level's start to its last fight". They run with `WARCHIEF_RIDES=1` (about a minute a ride) and print the lines of J2's report | `tests/sim/boss/warlord-ride.test.ts` l.16 to l.18, l.68 (main) | not owed: by design | none |
| O297 | Two words the roles need of a helper, held in the Warlord's own bag today (todos and WAITS lines in `src/sim/boss/warlord.ts` on `agent/boss-2` 66288fa0): a boss sends helpers to a place, harmless while they walk (`warlordOwn(fight).guardsTo`; J2's pick `Enemy.goTo?` and `Enemy.harmlessUntil?`), and a boss stands a helper still until a tick (`warlordOwn(fight).paused`; pick `Enemy.pausedUntil?`) | J2's mail, received between 4:10 and 4:13 AM MT; `game-plan/boss-cards/LA3-blighted-mire.md` l.141, l.145; `LA4-scorched-wastes.md` l.158; ASKS rev 23, N5, N6 | CONTRACT 4: asked after the cut | none |
| O298 **new** | M9 over J2's own cards (the roles' kit cards): no top block of J2 names a test of a ground mark for them (split from O187) | the lead's mail of 5:17 AM MT; `kit/07-QUALITY-BAR.md` l.41 | nothing (ruled by the lead: each owner writes M9 for its own cards in a file of its own folder; D's `m9.test.ts` stays D's (the lead's mail of 5:17 AM MT)) | M9 |

### L1 lords_builder (5)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O126 | D3's thin neutral trail and D7's pivot | R l.86 | nothing (CONTRACT 3 is on main 4d7e88cd (H7, V3): `pivot`, `bodySinks`, `bodyRises` are built in L1's scratch for rev 9 (`lords_builder.md` l.31 to l.36, r4); it goes on `agent/lords` on this main with LORD 009 1) | none |
| O127 | D4 "clipped at the arena rim": the disk is a whole circle | R l.133; L1's mail of 2:46 AM MT | not owed: the owner's word (L1's mail of 2:46 AM MT): the whole circle stands, no ask of the contract | none |
| O128 | `lord_hit_land_mult` of land 1 (given by the plan row's own note, LR58) is in no cell of `src/data`: the setting holds the five cells of lands 4 to 8 (MEASURED on d8ad8b5b: the key is in `settings.json`); Vane's strikes take the factor 1 | R l.90 | the lead: trial t27 (listed by the lead, 4:49 AM MT; not landed): DV17 d30a6ea3 holds `views.landMults` (O141); then L1 reads it | none |
| O242 | LORD 009 with its FIX and LORD SHIELD 74798b59 is on main with T26 (MEASURED). LORD 009 1: the test takes the field's own call and the casts go (`FieldModule.clearSolids?`, `RiderModule.shoveWay?` read as the contract types them): built in a scratch on trial/t24, "goes on agent/lords after the lead's T26 LANDED mail, on the new main, with its whole run" | `lords_builder.md` l.6 to l.22 (r4); the lead's mail of 4:49 AM MT, C | nothing (L1's next rev, LORD 009 1) | plays |
| O299 **new** | M9 over L1's own cards (the cards of its lords): no top block of L1 names a test of a ground mark for them (split from O187) | the lead's mail of 5:17 AM MT; `kit/07-QUALITY-BAR.md` l.41 | nothing (ruled by the lead: each owner writes M9 for its own cards in a file of its own folder; D's `m9.test.ts` stays D's (the lead's mail of 5:17 AM MT)) | M9 |

### L2 sample_mapper (9)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O130 | The events of the rim: the rules move `ring.r`, nothing tells the screen | R l.79 | nothing (CONTRACT 3 is on main 4d7e88cd (B13, V9): `ringChanged`, `ringFell` are the boss's and the lords' fill (README l.456); L1's scratch sends `ringFell` (`lords_builder.md` l.30, r4)) | none |
| O131 | F1, F6, F7 are sectors and F4, F5 capsules: a beam's or a ridge's end is round | R l.80 | contract_builder (CONTRACT 3B): `Hazard.shape` stays a `Shape` until four readers take `AnyShape` (README, pick 7; O250) | none |
| O132 | The soft shove of the lord's body | R l.91 (r3) | lords_builder (O123: the frame's read of `rider.shoveWay` on `agent/lords` e42b8d8; T22 landed the rider's side, and main holds no `src/sim/lords`). PICK of this placing: the row says "built by others with t22" and names no one | none |
| O133 | F3's wait for a rider who stays outside: ruled by the manager (BUILD-22, C.3) and built in LORD 5-8 2 c4a73026; the line owed is in the report ("the lord took 0 damage": `sample_mapper.md` l.13, r4, MEASURED by L2) | `sample_mapper.md` l.13 (r4); the lead's mail of 3:45 AM MT, C.3 | the lead: trial t27 (listed by the lead, 4:49 AM MT; not landed): LORD 5-8 2 c4a73026 | none |
| O215 | A7's turned fit has no test of its own (the first pair fitted in every test) | R l.64 (r2) | nothing | none |
| O216 | The Monarch's own moments and the hazards' group that outlives its card | R l.66 (r2) | nothing (CONTRACT 3 is on main 4d7e88cd (V3, H2)) | none |
| O243 | Addendum 009 on LA5.10 to LA8.10: in LORD 5-8 2 c4a73026 (`sample_mapper.md` l.6, r4: STATED by the block's title) | `sample_mapper.md` l.6 (r4) | the lead: trial t27 (listed by the lead, 4:49 AM MT; not landed): LORD 5-8 2 c4a73026 | plays |
| O300 **new** | M9 over L2's own cards (the cards of its lords): no top block of L2 names a test of a ground mark for them (split from O187) | the lead's mail of 5:17 AM MT; `kit/07-QUALITY-BAR.md` l.41 | nothing (ruled by the lead: each owner writes M9 for its own cards in a file of its own folder; D's `m9.test.ts` stays D's (the lead's mail of 5:17 AM MT)) | M9 |
| O307 **new** | BUILD-24: F3's shield: in LORD 5-8 2 c4a73026, not on main | BUILD-24 (the manager, 5:10 AM MT), as the lead's mail of 5:17 AM MT gives it; its text is in no file I can read | the lead: trial t27 (listed by the lead, 4:49 AM MT): LORD 5-8 2 c4a73026 | plays |

### DATA pipeline_builder (13)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O135 | The measures of a form beyond the common ones: DV16 d79eb59 is on main (MEASURED). The lords' A list: done in DV17 d30a6ea3 (five settings, `views.lordRules`: STATED by the data agent's mail of 4:28 AM MT; MEASURED: `lordRules` is named under `src/data` on `agent/data-views` and not on main) | the data agent's mail of 4:28 AM MT; `pipeline_builder.md` l.5 (r4) | the lead: trial t27 (listed by the lead, 4:49 AM MT; not landed): DV17 d30a6ea3 | none |
| O136 | The elites' view: the trims named apart in DV17 d30a6ea3 (`views.eliteTrims`, `elite_veteran_from_level`); of their numbers only Ashen Finality's are in (`views.eliteAttacks`). The others: "their owner mails the rows" | the data agent's mail of 4:28 AM MT; `pipeline_builder.md` l.61 (r4) | elites_builder (the rows of the other Level 6 trims' numbers; D2 asked the data for six cards' measures at 3:53 AM MT, `elites_builder.md` l.39 to l.42, r4) | none |
| O137 | A view `runnerLand(land)` | R l.79; the data agent's mail of 3:28 AM MT | nothing (NOT done in DV17 (the data agent's mail of 4:28 AM MT)) | none |
| O138 * | A name for "at most once a second": the plan's line holds no numeral | R l.79 | UNKNOWN: the plan | none |
| O139 | The screens helper's parsed locks, mount land, value kind, charge setting; the lesson-showing rules | R l.80; the data agent's mail of 3:28 AM MT | nothing (NOT done in DV17 (the data agent's mail of 4:28 AM MT; `pipeline_builder.md` l.63, r4)) | none |
| O140 | The sound's view after SOUND 6: 78 cues stand ahead of the data's view on DV16, 34 once DV17 is on main (17 mutation stages, 16 gates of the lords, E066); 8 of 83 ends differ (S001 to S008, S1's pick). "The rows are mailed to the data with this rev" | `core_math_builder.md` l.64 to l.68, l.83 to l.89 (`agent/sound` cdd9dcfc) | the data: the rows are with the data agent (DV18); the 44 that DV17 takes wait on its landing | M10 |
| O141 | A view of `lord_hit_land_mult` by all eight lands: done in DV17 d30a6ea3 (`views.landMults`, `landMult(name, land)`: STATED by the data agent's mail of 4:28 AM MT) | the data agent's mail of 4:28 AM MT | the lead: trial t27 (listed by the lead, 4:49 AM MT; not landed): DV17 d30a6ea3 | none |
| O142 | The Warchief's standard as a target: the plan gives it no size | R l.84 | not owed: ruled out: "`warchief.standard_radius_*` (ruled out, 3:29 AM MT)" (`pipeline_builder.md` l.65, r4); the standard's aim class stands and the two sizes are owed again when a fight of its own level plays (the lead, 3:45 AM MT, C.7) | none |
| O143 * | The plan gives the knight and a weapon's effect no id, so nothing is added for the parts | R l.85 | not owed: MEASURED in `parts/PARTS.json` (PARTS 4, on main): the register keys them itself, the knight as `scene_stand_in` `level.rider` (`kit/03` l.51) and one `weapon_effect` a form, 42 (`kit/03` l.53); the data adds nothing | none |
| O217 | `src/sound/ends.ts` and `triggers.ts` still read the sound's own files, not the data's views `soundEnds` and `soundTriggers` ("not ordered"); the ends are held to the view by no test of the sound's. `TriggerSource` keeps the word `contract3`, used by nothing | `core_math_builder.md` l.86 to l.93 (`agent/sound` cdd9dcfc) | nothing (not ordered: S1's own NOT DONE) | M10 |
| O218 | The land table's overrides of a role's kit cards by land, as a view (J2 asks) | `scaffold_builder.md` l.64, l.65 (r2) | nothing | none |
| O273 | R21 (the three times of a giant's and a boss's death), R23 (`tell_last_key_share` and the two curves), R25 (B4's skid) and land 4's eight of R44: in DV17 d30a6ea3 (STATED by the data agent, 4:28 AM MT) | `kit/REQUESTS.md` R21, R23, R25, R44 | the lead: trial t27 (listed by the lead, 4:49 AM MT; not landed): DV17 d30a6ea3 | none |
| O278 | R31 (the paint's numbers of the danger marks by name) and land 5's nine of R44, for DV18; with them, asked for DV18: the lords' march step, the three class words of the 72 and the 8 lords by body id, the lords' lore under keys (the manager's ruling BUILD-22, C.4) | `kit/REQUESTS.md` R31, R44; `pipeline_builder.md` l.68 (r4) | nothing (DV18 ("no sooner than an hour after this rev's push")) | none |

### S1 core_math_builder (6)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O144 | The sound on CONTRACT 3's events: SOUND 6 cdd9dcfc. "No trigger waits on CONTRACT 3 any more"; `signals.ts` reads the 19 new events and the new fields of the old ones | `core_math_builder.md` l.3 to l.37 (`agent/sound` cdd9dcfc); S1's mail of 5:00 AM MT | the lead: landing of SOUND 6 cdd9dcfc (`agent/sound`; MEASURED: it holds 4d7e88cd; mailed to the lead green: STATED by S1's mail of 5:00 AM MT) | M10 |
| O145 | The cues that waited on CONTRACT 3: in SOUND 6, 1,356 cues, 1,275 with a trigger of the rules, 81 waiting (the app alone 61, the scene alone 20, CONTRACT 3 0): STATED, printed by its tests | `core_math_builder.md` l.61 to l.63 (`agent/sound` cdd9dcfc) | the lead: landing of SOUND 6 cdd9dcfc (`agent/sound`; MEASURED: it holds 4d7e88cd; mailed to the lead green: STATED by S1's mail of 5:00 AM MT) | M10 |
| O146 | The count of cues over the rides of the 80 levels | R l.26 | riders_builder (`npm run levels`) | M10 |
| O147 | The loop points and "only the playing music track is held decoded" | R l.36 | not owed: they wait for sound files, and no file is made in this phase (ElevenLabs 0) | none |
| O219 | The sound's lines for CONTRACT 3B: done in SOUND 6 (a null `enemyHit.weapon` is taken; `tests/sound/count.test.ts` and `src/sound/triggers.ts` name `EVENT_TYPES` nowhere: MEASURED by S1 with `rg`), "so the 19 names may move into `EVENT_TYPES` when A likes" | `core_math_builder.md` l.73 to l.77 (`agent/sound` cdd9dcfc); S1's mail of 5:00 AM MT, 1 | the lead: landing of SOUND 6 cdd9dcfc (`agent/sound`; MEASURED: it holds 4d7e88cd; mailed to the lead green: STATED by S1's mail of 5:00 AM MT); then A's CONTRACT 3B (O250) | M10 |
| O306 **new** | BUILD-24: S020 and S021 at one trigger | BUILD-24 (the manager, 5:10 AM MT), as the lead's mail of 5:17 AM MT gives it; its text is in no file I can read | nothing (the sound's own (the lead names no other)) | M10 |

### T1 tools_builder (7)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O150 | MARKS: the signature is checked (hashes, binding, signature, chain; no trust root held), a shipped picture outside `public/assets/` fails by name, JPEG and WebP blocks are read, and marks is the gate's line MARKS: done at MARKS KIT c80eb0c4 on `agent/gate` (STATED by the tools agent's mail of 4:31 AM MT; R13) | the tools agent's mail of 4:31 AM MT; `kit/REQUESTS.md` R13 | the lead: trial t27 (listed by the lead, 4:49 AM MT; not landed): MARKS FLOOR 54d73db5 on MARKS KIT c80eb0c4 | none |
| O151 | MARKS: no sound file's own mark is read | R l.35 | not owed: no sound file in this phase | none |
| O152 | The helper commands `audiomap`, `cut`, `mix`: MEASURED, in no package.json of main or agent/gate | `work/PHASE-2-MAP.md` l.39, l.293 | the lead: the map's question 4 (my pick: the film's phase) | none |
| O153 | Skipped in a sparse clone, 1 test: "reads the cut of the repo's own kit pieces" | `tests/tools/review.test.ts` l.47 (main) | not owed: the clone (`references/kit/parts/` not checked out) | none |
| O221 | One whole gate run, the result in one mail: ordered again on 4d7e88cd as GATE T26, with its lines by owner (the lead, 4:49 AM MT) | the lead's mail of 4:49 AM MT | nothing (T26 landed) | M15 |
| O222 * | Marks as a line of the gate: done at MARKS KIT c80eb0c4 (trial t27). The search of the plan's text keys that read `src/ui` and `src/app` only was a search by hand for one table of T1's report, no line of the gate; M7 reads the tests titled `M7:` and the plan's own check of the text (STATED by T1's answer, 5:25 AM MT) | R l.30, l.45 (r2) | not owed: no gate line holds the search; "if the lead wants every placeholder of the plan is filled by some code held by a test, that is a new order" (T1's reading: the screens', as an M7 test) | none |
| O282 | R37: the plan's contrast screen as a check in Node: MARKS FLOOR 54d73db5 (`agent/gate`). NOT MEASURED there: Q6's two stills ("Q6 is asked to run the command on them and mail its two lines") | `kit/REQUESTS.md` R37; `tools_builder.md` l.64 to l.73 (r4) | the lead: trial t27 (listed by the lead, 4:49 AM MT; not landed): MARKS FLOOR 54d73db5 | none |

### V1 scaffold_builder (15)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O154 | The wiring into `src/app/store.ts` (the three calls, mailed 12:50 AM MT) | R l.104 | screens_app_builder | M11 |
| O155 * | The upgrades' ids are checked for form only (`readSaveRules()` no longer throws on main: SAVES 6b0ae3f7 and DV15 are on d8ad8b5b, and the whole test is green there) | R l.105, l.109 | the lead: in SAVES 4 5a57d605 (pushed; "its whole run is running, the lead gets the mail when green": STATED by V1's mail of 5:24 AM MT) | M11 |
| O156 | The screens and banners of saving (Resume panel, cannot-save banner, Import, Delete) | R l.103 | screens_helper_3 and screens_app_builder | M11 |
| O157 | H6 in full: the writer's claim shared between tabs, Take over, the other tabs read-only | R l.99 | nothing (V1's alone, after J3 SIGNS B (lands 6 to 8) unless the lead reorders (V1's mail)) | M11 |
| O158 | H4's re-placement at the edge on resume | R l.101 | CONTRACT 4: R9 is for CONTRACT 4 (ASKS) | M11 |
| O159 | The save's half of `extra_try_used`: "a test `M12.17:` follows the field" | R l.111 | rider_field_builder (and R2) | M12 (M12.17) |
| O160 | The lost graphics context survived, in `src/core/` with the packs owner | R l.114 | nothing (V1's alone, after J3 SIGNS B unless the lead reorders (V1's mail)) | M12 (M12.7) |
| O161 * | `visibilitychange` in a real browser | R l.115 | nothing (STATED by V1's answer: waits on nothing but V1's own run in the sandbox's browser (`tests/app/save/page-check.mjs`, a tab hidden and shown); no device. It comes with O157's rev) | M12 (M12.12) |
| O223 | SIGNS B (lands 6 to 8; LA6 mailed as 1d30242): the slab as a body a weapon can hit (the frame lays none until t22; its target size is the manager's to name) | R l.60 to l.62; `boss_roles_builder.md` l.51 (r3) | boss_builder (the frame that calls a role, O109: `src/sim/boss/index.ts` on main calls no role, STATED by boss_roles_builder.md l.51) and the manager's size (the lead's mail of 2:30 AM MT) | none |
| O224 * | SIGNS B: "never triggers Cinder Fall when any called guard dies": the enemies' and the frame's | R l.63 (r2) | elites_builder: Cinder Fall is D2's card, so the one line is in the elites' folder (STATED by D's answer). STATED by V1's answer (5:24 AM MT, read in `src/sim/boss/index.ts` l.1275): a called guard is spawned with the form `helper`, and the frame writes no `parent` there today, so the line may read the form today or `Enemy.parent` once written; no ask of CONTRACT 4. V1's part is the todo at `tests/sim/boss/warlord-la6.test.ts` l.471, made a test when Cinder Fall is on main | none |
| O225 | SIGNS B: the Marshal walks only by `warlord.keep_L`; in the tests he stands | R l.66 (r2) | nothing (`warlord.keep_L` is named under `src/data` on main (MEASURED: DV16)) | none |
| O263 | SIGNS B, land 7: Between the Stilts cannot be earned in a ridden game: `src/sim/rider/index.ts` l.387 to l.388 (`standOf`) makes every body of form `boss` solid | R l.58 to l.62 (r3) | the lead: trial t27 (listed by the lead, 4:49 AM MT; not landed): B INSIDE 178c0b73 (O6) | none |
| O264 | SIGNS B, land 7: `horsethief.shadow_head_L` has no name in the data; the rule is proved on a stand-in (`herald.stilt_gap_L`), its own value's test is todo | R l.63 to l.65 (r3) | nothing (`horsethief.shadow_head_L` is named under `src/data` on main (MEASURED: DV16)) | none |
| O286 | R42: SAVES 3 116394c4 (`account.doors`, `lockLine(door)`, `isDoor(door)`; SAVES 2 on one history with SIGNS B): built, "the whole run of the tree is in the mail SAVES 3 <rev>, on the new main". The writer of a door is the app's (G), on `bossKilled` and `mutationStage` (V1's PICK) | `kit/REQUESTS.md` R42; `scaffold_builder.md` l.3 to l.34 (r4) | nothing (V1's next mail on this main) | M11 |
| O293 | BUILD-22, C.6: one line back on the Skylord's shards (which flight time is built); the Warlord's kneel: three picks to log (where the loop takes up; whether a kneel once earned holds; whether a ring still filling is cleared with the tell). The report holds the kneel (l.312, r4) and a question on the flight time (l.306, r4); whether the lines were mailed is not seen by me | the lead's mail of 3:45 AM MT, C (the manager's mail BUILD-22), point 6; `scaffold_builder.md` l.306, l.312 (r4) | nothing | none |

### K1 sandbox_prober (4)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O163 | The store build's reading of the made file of wordings (no store build exists) | R l.33 | screens_app_builder | M12 (M12.16) |
| O164 | Whether the store build's wordings go into `src/data` instead of a made file | R l.22 | the lead: a question with its pick | M12 (M12.16) |
| O165 | The iPhone's extra line of the Save status row: a PROPOSAL with no key in the plan | R l.34 | Brandon: a proposal of the plan | none |
| O269 | PACKS on main 4d7e88cd with the whole counts and `npm run packs` (the lead, 4:49 AM MT; K1's word of 4:22 AM MT). The two reds between PACKS and the door of trial t25 (`sandbox_prober.md` l.29 to l.68, r4); the seam `settingsLayout` is built at 985b1a4d (R41) | the lead's mail of 4:49 AM MT; `sandbox_prober.md` l.5 to l.68 (r4) | nothing (K1's next rev; the door's mend is G's (O265)) | M12 (M12.5), M13 |

### R1 phase1_mapper (3)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O167 | FIRST-RUN: `boss_warning`, `evolution` and the eight screens G names as not on the road are UNKNOWN | R l.44 | screens_app_builder (the road wired) and capture_replay_builder (a ride) | none |
| O169 | 2,310 parts, every one in the state `stand-in` | `parts/PARTS.json` (agent/parts) | not owed: the state this gate asks (`kit/07` l.71) | none |
| O226 | The register's `attack` kind is 87 lines read from the catalogue; DV15 holds 156 attack cards. Whether the kind follows the data's cards is my open question | the lead's mail of 3:10 AM MT | not owed: the lead's word of 3:10 AM MT: the pick stands (the kind stays the catalogue's 87 lines until a painter names a part by a card) | parts |

### Q bodies_builder (8)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O170 | The Hook in the real level: the scene's item carries no attack state | R l.36, l.63 | enemies_builder (`Enemy.act`, README l.454) and scene_builder (SCENE 18 lists it; O57) | none |
| O171 | The proof from the replay file (`npm run view -- --replay` stands on agent/capture) | R l.46 (r2) | riders_builder: "proofs from a committed replay wait for H's ride" (the lead, 4:49 AM MT, C) | none |
| O172 | `installBodies()` is called by no file of the game, and no file enters `common` beside `la1` | R l.65 | sheets_builder (WORLD 2: the one install function of `src/world/index.ts`) and screens_app_builder (WORLD BOOT): `kit/REQUESTS.md` R8 on main d526c4b | none |
| O173 | The values of `plan-lines.mjs` (18, and six more of LR175 for the rim: 24) have no name in `src/data`: "Values by the pipeline's names" is NOT DONE | R l.18, l.46 (r2) | nothing (DV16 is on main: "the 18 values by DV16's names in the place of my plan lines" (`bodies_builder.md` l.87, r4)) | none |
| O174 | Of the bodies, after BODY ELITE 2b0a6da3 (the elite's own death, the rim going dark, the veteran ring, the gaps of `BALANCE-feel.md` l.214 at 11e18eb3: STATED by Q3's mail of 4:01 AM MT and R l.11, r4): the crest (asked of the lead with BODY WINGS, "no answer yet"); the elite's other clips with the Elite column's key counts; no still of an elite's death in the level; the level's rim in whole device px and the 18 values by DV16's names (SCENE 16 and DV16 are on main now) | Q3's mail of 4:01 AM MT; `bodies_builder.md` l.82 to l.89 (r4) | nothing (SCENE 16 and DV16 are on main (MEASURED); BODY ELITE goes with WORLD 4) | none |
| O175 * | No picture got a number: the comparison sets do not exist | R l.38 | Brandon: STATED: `kit/07-QUALITY-BAR.md` l.125 to l.128 and `kit/10-KICKOFF.md` l.41: the comparison sets are Brandon's to choose and reach the build by an addendum; until then every unit reads `not scored: no comparison sets` | none |
| O228 | No elite hound stands in the run of seed 20261202 before it ends: the hound's elite is shown by the dev page's strips only | R l.45 (r2) | nothing | none |
| O304 **new** | BUILD-24: a regular's strike unwarned. Q3's part: the painted keys | BUILD-24 (the manager, 5:10 AM MT), as the lead's mail of 5:17 AM MT gives it; its text is in no file I can read | UNKNOWN: whether the painted keys wait on F's stand-in or on nothing: UNKNOWN | UNKNOWN |

### Q floors_builder (9)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O176 | No one imports `src/world/floors/`: the game shows no painted floor | R l.44 | sheets_builder (WORLD 2) and screens_app_builder (WORLD BOOT): `kit/REQUESTS.md` R8 on main d526c4b. MEASURED on d8ad8b5b: no `src/world/floors` | none |
| O179 | The proof sheet of FLOOR REF is 11 MB as PNG and 3.3 MB as JPEG, over the 3 MB line | R l.47 | the lead: a question with its pick | none |
| O180 | Whether generated pictures may ship in the game that is sold | R l.51 | Brandon: "until Brandon names the account's plan" | none |
| O229 | P10 after LOOT 21663cb0 (the gems and the gold) and CHEST a68541e (the three chests, the four pickups): the three solids, the props' break frames, the open frame of a touched chest, a soft-edged shadow frame, the loot's second pass, floor pass 3, the frame time at the upright phone's window | `floors_builder.md` l.5, l.29 (r3) | nothing (its by the lead's word of 2:38 AM MT) | none |
| O230 | The props seen in a real run; the app does not enter pack `la1`; nothing is in `public/assets` | R l.43 (r2) | sheets_builder (WORLD 2, the install function of R8) and screens_app_builder (WORLD BOOT) | none |
| O231 | The base in one layer with no mirror figure (a tile whose edges fade, or a tile painted to repeat): not tried; the outline measure on painted bodies: none is built | R l.42, l.44 (r2) | nothing | none |
| O232 | The frame time of the two base layers on a phone: not measured | R l.41 (r2) | Brandon: a real device (as O184) | none |
| O248 | Addendum 009 (Q2, the props): a painted prop leaves by the same show; "no solid is painted yet" (`floors_builder.md` l.29, r3) | `floors_builder.md` l.29 (r3) | scene_builder (what the prop's item carries, O244), and its own three solids (O229) | none |
| O253 | CHEST a68541e5 is packed in WORLD 3 e5031175 (the lead's list of 3:45 AM MT). The gems: retaken to PA3 by the manager's ruling (BUILD-22, C.2: cyan shard, violet diamond, emerald peaks; GEMS 0a2fa363: `sheets_builder.md` l.26, r4); LOOT 2 goes with WORLD 4 | `floors_builder.md` l.5, l.50 (r4); `sheets_builder.md` l.26 (r4) | the lead: trial t27 (listed by the lead, 4:49 AM MT; not landed): WORLD 3 e5031175; LOOT 2 with WORLD 4 | none |

### Q sheets_builder (7)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O181 | Nothing in the app or the capture calls `enter(<land>)`: the built game shows stand-ins | R l.66 | screens_app_builder (WORLD BOOT, R8); `npm run view` of the capture does not call the install either (`sheets_builder.md` l.27, r2) | none |
| O182 | The floor in the pack (order 2) | R l.11 | floors_builder (FLOOR) | none |
| O184 | Load time on a phone or with a graphics card | R l.8, l.69 | Brandon: a real device: the cloud machines draw in software | none |
| O233 | WORLD 3 e5031175 (Q1; on 1f6cef35 with BODY RIM daaa74fc, CHEST a68541e5, GIANT f8749277, MARKS 1 b49ab56, KIT b36d3a50, FX DEATH 7fa6108, RIDER b9594977: the lead's list of 3:45 AM MT; no red or green-cluster gem in a pack). WORLD 2 54c7c73c is on main with T23 (MEASURED). WORLD 4 packs KIT, FX 3, MARKS 3, BODY ELITE, OGRE and LOOT 2 with R40 (the lead, 4:49 AM MT) | the lead's mails of 3:45 and 4:49 AM MT; `sheets_builder.md` l.15 to l.39 (r4) | the lead: trial t27 (listed by the lead, 4:49 AM MT; not landed): WORLD 3 e5031175; WORLD 4 is Q1's next | none |
| O280 | R34: `npm run view` calls `install()`: answered by the pack owner with WORLD 3, no line is needed ("`npm run view` opens the game's page and the door paints it", MEASURED by it in a scratch join); it holds once the door is on main | `kit/REQUESTS.md` R34 | the lead: landing of the door (O265) | none |
| O284 | R40: the door calls `void ready.then(() => installField())` and the part `ui-kit` lies in the pack `common`; WORLD 4 packs KIT, FX 3, MARKS 3, BODY ELITE, OGRE and LOOT 2 with it | `kit/REQUESTS.md` R40; the lead's mail of 4:49 AM MT, C | nothing (Q1's next rev, WORLD 4) | none |
| O303 **new** | BUILD-24: a regular's strike unwarned. Q1's part: the painted keys | BUILD-24 (the manager, 5:10 AM MT), as the lead's mail of 5:17 AM MT gives it; its text is in no file I can read | UNKNOWN: whether the painted keys wait on F's stand-in or on nothing: UNKNOWN | UNKNOWN |

### the lead (3)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O185 | The judged list under `## Judged list` of `kit/PROGRESS.md` | `work/PHASE-2-MAP.md` l.45 | capture_replay_builder (the views set) | judged |
| O186 | The live address | `work/PHASE-2-MAP.md` l.43 | Brandon: STATED (`kit/PROGRESS.md`, Status): the question is logged under rule 22 | plays |
| O249 | Addendum 009, rule 10 and what it leaves UNKNOWN: whether props that leave at a lord's lock look right is Brandon's to say at a play review of a level 10; lands 5 to 8 are not measured | `kit/addenda/009-a-lords-ring.md` (main 83c5599a), rule 10 and "What is UNKNOWN" | Brandon: named to him in the list he reads | none |

### no owner named (1)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O188 | GATE 19B b59b4dea: MEASURED, not on main; `agent/gate` holds 4d7e88cd since 29a78c95 (MEASURED at the fetch of 5:02 AM MT). Ordered now: one whole gate on 4d7e88cd, niced, mailed as GATE T26 with its lines by owner (the lead, 4:49 AM MT) | the lead's mail of 4:49 AM MT; `tools_builder.md` l.3 (r4) | nothing (T1's: GATE T26) | M7 |

### Q effects_painter (3)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O234 | FX DEATH (Q7, P12): the real level from the replay at the four windows beside FX7-1, the death at 100 and 400 percent in the level, the 5 second clip; `graphics_quality` does not thin the pieces; `flashing` off and `reduce_motion` are not read; the Greatsword's swing (P11) and the status marks (P14) | `work/reports/effects_painter.md` (`agent/world-effects` cb6f3f3) l.14 | nothing | none |
| O235 | The sink to carry `blood_effects` and `vfx_brightness_pct`; the spark's and the burst's item to carry the direction of the blow | `work/reports/effects_painter.md` l.14, l.15 | screens_app_builder: the sink carries the two settings since SCENE 16 (R14, on main); "the painters' settings on the view (`setBlood`, `setBrightness`): not wired" (`screens_app_builder.md` l.38, r4). The blow's direction stands in in SCENE 16 (R15); the state's part is CONTRACT 4's (ASKS N1) | none |
| O262 | A painter's proof from a committed replay: `replays/la1-1-none-seed-0.json` is refused by name on the data set of main (MEASURED by Q7: `refuseReplay`); "prove from your own ride of the same rider and seed and say so on the still" (the lead, 3:15 AM MT) | `effects_painter.md` l.14 (r3); the lead's mail of 3:15 AM MT | riders_builder (RIDE T22, O89) | none |

### Q kit_builder (4)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O236 | KIT 1 (Q8, P13): `public/assets/ui/` is not committed (`public/assets/` is committed by the packs' owner alone); no npm line for `pipeline/art/ui_kit.mjs` | `work/reports/kit_builder.md` (`agent/world-kit` c85686e) l.51, l.52 | the lead: WORLD 4 packs KIT (the lead, 4:49 AM MT); R10: the lead adds the script line in the landing that brings KIT to main | none |
| O237 | The three screens painted at the four windows (they need PAINT and the composer's `piece`) | `work/reports/kit_builder.md` l.53 | screens_helper_3 (PAINT) and screens_app_builder (`piece`) | none |
| O238 | The enemy's health bar and the numbers (`level.enemy.health`, `level.number`): not begun | `work/reports/kit_builder.md` l.54 | nothing (Q8's by the lead's mail of 2:40 AM MT) | none |
| O239 | Three parts lacking (`icon.guide_arrow`, `icon.close`, `icon.boss_skull`): none generated; "each goes to the lead first as a reference" | `work/reports/kit_builder.md` l.30, l.55 | the lead: a reference each | none |

### Q marks_painter (3)

| Id | What | File and line | Waits on | Gate line |
|---|---|---|---|---|
| O259 | MARKS (the marks' painter, `agent/world-marks`): the pairs on the painted floor, the stills at the four windows, the clip, the other three shapes' pairs; Way A fronts (chevrons, ticks); the gold cue of an elite that leaves. Since MARKS 1: bcd0e78, the approved look by the lead's ruling (STATED by the commit's subject) | `marks_painter.md` l.69 to l.77 (`agent/world-marks`) | nothing | none |
| O260 | MARKS: the release flash and a lane cleared behind its leading body (the item carries no live age): R29 | `kit/REQUESTS.md` R29 (main) | scene_builder (SCENE 18; the contract agent if the state lacks the age): ordered Dec 3, 4:31 AM MT | none |
| O261 | MARKS: the overlap order (`mark_draw_order`), the wash cap of two, and "after the light": "the scene lays the rows; a painter sees one item" | `kit/REQUESTS.md` R28, R33 (main); `marks_painter.md` l.140 (r4) | scene_builder (SCENE 18: R28 the order and the cap; R33 a word on the layer): ordered Dec 3, 4:31 AM MT | none |

### 3.1 Closed

| Id | Closed in | Owner | What was owed | Why it is closed |
|---|---|---|---|---|
| O189 | rev 4 | no owner named | 7 screens have no binder file by their name on any of `agent/screens` 1f5ec825, `agent/screens-2` 90f58441, `agent/screens-3` bbdca671 (MEASURED by `git ls-tree`): banish_confirm, controller_lost, def | none needs a binder file of its name: a binder is found by the `screens` list its file exports (`src/ui/bound.ts` l.3, l.15), and each of the seven is named in a binder on main 4d7e88cd (MEASURED by `git grep`: victory and defeat in `results.ts`, banish_confirm in `level_up.ts`, controller_lost in `hud.ts`, leave_prompt, end_run_confirm and restart_confirm in `pause.ts`); STATED by G's answer: all seven are on the run's flow (`src/ui/flow.ts` l.42 to l.58) |
| O1 | rev 4 | A contract_builder | CONTRACT 3 itself: cut, 83b27c6f on `origin/agent/contract-3` (MEASURED: holds fa0ae7a1; STATED by A's mail, received between 3:23 and 3:24 AM MT: npm test exit 0, 3,139 passed, 0 failed, 43 skipped,  | CONTRACT 3 83b27c6f is on main 4d7e88cd with T26 (MEASURED: an ancestor of main 4d7e88cd). What each owner fills is section 2.5; the lines the cut left are O250 |
| O29 | rev 4 | D enemies_builder | M9's mend of the regular Hook's tell hazard: built in ENEMIES 2bc7639; M9 plays 30 cards, 17 with a mark, 13 without, 0 not built (STATED by D) | ENEMIES 2bc7639 is on main (MEASURED: an ancestor of main 4d7e88cd) |
| O55 | rev 4 | E cards_chests_builder | The loan ridden by the real rules: built, fc0ec54. MEASURED: `agent/cards-chests` 2eb1655 holds fa0ae7a1 | CARDS O55 2eb1655 (fc0ec54) is on main with T26 (MEASURED: an ancestor of main 4d7e88cd) |
| O61 | rev 4 | F scene_builder | `scene.propInView` and `scene.propOutOfView`: built in SCENE 15 9b863906 (STATED by the commit's subject and R l.6). MEASURED: 9b863906 is not an ancestor of fa0ae7a1 | SCENE 15 9b863906 is on main with T23 (MEASURED: an ancestor of main 4d7e88cd) |
| O100 | rev 4 | I capture_replay_builder | `judged/` read by M4's proof: built at 17ba4c3 (JUDGED 2). MEASURED: 17ba4c3 is not an ancestor of fa0ae7a1; `agent/capture` 47ac0ba holds fa0ae7a1 | JUDGED 2 17ba4c3 and JUDGED 3 with WALK MARK 47ac0ba7 are on main with T26 (MEASURED: an ancestor of main 4d7e88cd) |
| O103 | rev 4 | J boss_builder | J OVER (addendum 008, the boss's side): built, eb016f9, caae3db with its report (STATED by R l.3, r3, and the lead's mail of 3:15 AM MT). MEASURED: caae3db is not an ancestor of fa0ae7a1 | J OVER caae3db (eb016f9) is on main with T23 (MEASURED: an ancestor of main 4d7e88cd) |
| O123 | rev 4 | L1 lords_builder | B's shove against the lords (addendum 008, rules 3 and 4): the read of `rider.shoveWay` is on `agent/lords` e42b8d8 ("the knight over the lord's body reads the rider's shoveWay": STATED by the commit' | the read of `rider.shoveWay` (e42b8d8) is on main with LORD 009 74798b59 (MEASURED: an ancestor of main 4d7e88cd); the cast that reads it goes with LORD 009 1 (O242) |
| O125 | rev 4 | L1 lords_builder | D7's point and its way out: built, rev 7 37c62aa (STATED by L1's mail of 3:12 AM MT: 240 files, 3,249 passed, 0 failed, 34 skipped on d8ad8b5b). MEASURED: `agent/lords` e42b8d8 holds fa0ae7a1 | PHARAOH 37c62aa is on main (MEASURED: an ancestor of main 4d7e88cd) |
| O162 | rev 4 | K1 sandbox_prober | M12.5: green on `agent/packs` (STATED by sandbox_prober.md l.26). PACKS dfeb060 holds fa0ae7a1 (MEASURED); STATED by R l.7 to l.10 (r3): 240 files, 3,184 passed, 0 failed, 42 skipped, `npm run packs`  | PACKS dfeb0609 is on main with T26 (MEASURED: an ancestor of main 4d7e88cd). What the door and PACKS owe each other since trial t25 is a row of its own (new in this rev, under K1) |
| O168 | rev 4 | R1 phase1_mapper | The register reads the statuses and pickups from the data's own tables: PARTS 4, now 0e63f02 on `agent/parts` (holds fa0ae7a1). MEASURED on it: npm test exit 0, 231 files, 3,123 passed, 0 failed, 43 s | PARTS 4 0e63f02 is on main with T26 (MEASURED: an ancestor of main 4d7e88cd); `node pipeline/parts.mjs --check` PASS on the merged tree 4ed13699 (MEASURED, 4:49 AM MT: 2,310 parts, 27 kept lines) |
| O178 | rev 4 | Q floors_builder | The crate and the food barrel of LA1.1: painted, `agent/world-floors` 73d7ef7d (PROPS d69d1144 mailed to the lead) | PROPS d69d1144 (73d7ef7d) is on main with WORLD 2, T23 (MEASURED: an ancestor of main 4d7e88cd) |
| O193 | rev 4 | D2 elites_builder | The five bands (`RitualBand`): not built | the bands are built in ef46f02 (STATED by the commit's subject; O257) and ELITES f2ebed5 is on main (MEASURED: an ancestor of main 4d7e88cd) |
| O197 | rev 4 | F scene_builder | `takeSignals` in the contract of the scene: on `agent/scene` 070ea73, e9232ca ("the way out for the scene's signals (takeSignals in the contract)": STATED by the commit's subject; MEASURED: 070ea73 ho | `takeSignals` e9232ca is on main with SCENE 16 (MEASURED: an ancestor of main 4d7e88cd); the app's drain of it is G's (O73) |
| O214 | rev 4 | L2 sample_mapper | The lords of lands 6, 7 and 8: built on `agent/lords-2`: LORD 6 cf6d7704, LORD 7 1 5d72e1f8, LORD 8 rev 1 6e8504fd (STATED by L2's mails; 259 files, 3,498 passed, 0 failed, 43 skipped on the tree that | LORD 6 cf6d7704, LORD 7 1 5d72e1f8 and LORD 8 1 6e8504fd are on main with T26 (MEASURED: an ancestor of main 4d7e88cd) |
| O220 | rev 4 | S1 core_math_builder | `src/sound/pairing.ts` on the data's view: built, SOUND 5 (93f97f1, report d4f7597). MEASURED: `agent/sound` 96a231b holds fa0ae7a1. The view lacks the 53 cues' rows and 11 triggers, so `src/sound/tri | SOUND 5 f4f992d6 and SOUND 5b 547a39f3 are on main with T26 (MEASURED: an ancestor of main 4d7e88cd); the cues the view lacks are O217 |
| O227 | rev 4 | Q bodies_builder | The rim's width is held in L, not in LR202's whole device px: the sink is to give the length of one device px in L. The health bar's lower side is to clear a painted elite (1.35 L above the feet) | R11 and R12's bar are in SCENE 16 6c866943, on main with T26 (MEASURED: an ancestor of main 4d7e88cd; `kit/REQUESTS.md` R11, R12). The rim drawn by it is Q3's (O174); the damage number over a painted body is R12's rest, in SCENE 17 (new row) |
| O241 | rev 4 | B rider_field_builder | Rev `B 009`: the field keeps the solids a lord's ring cleared: 77a538f on `agent/rider-field` (STATED by the commit's subject; MEASURED: the head c7c22e8 holds fa0ae7a1). No report block names it yet  | B 009 77a538f, with its FIX 9b9b1526, is on main with T26 (MEASURED: an ancestor of main 4d7e88cd) |
| O254 | rev 4 | B rider_field_builder | B1, the walled maps: the Courtyard's and the Bridge's walls and escape gates in the field (3dd4de2), the rider held inside, the shove at a wall, the camera at a map edge (c7c22e8): built (STATED by th | B1 WALLS 3dd4de2 (287e55f) is on main with T26 (MEASURED: an ancestor of main 4d7e88cd); what is next of B1 is O255 |
| O257 | rev 4 | D2 elites_builder | The bands five elites hold between their cards (Houndmaster, Elder Briar Witch, Sun-Priestess, Blizzard Caller, Armillary Countess): found not built in rev 5 (R l.67), built in ef46f02 ("read by name" | ef46f02 and 4783eef are on main with ELITES f2ebed5 (MEASURED: an ancestor of main 4d7e88cd) |
| O13 | rev 4 | B rider_field_builder | Skipped on main fa0ae7a1, 7 tests of `tests/sim/rider/rise.test.ts` ("SKIPPED until B1 ... CONTRACT 3 item 7"): MEASURED in my run. The routine is built on `agent/rider-field` (07f9217) on stand-ins o | MEASURED in my run on 4ed13699: the 7 tests of `tests/sim/rider/rise.test.ts` ran and passed on main 4d7e88cd; none is skipped. The contract's names for the rise are O10 |
| O116 | rev 4 | J2 boss_roles_builder | todo: the Runner's burst to Sprint; R l.133 | MEASURED: `tests/sim/boss/runner.test.ts` on main 4d7e88cd holds three `it.todo` (l.762, l.763, l.925: O118, O119, O120) and none of this name; STANDARD cd02eaf is on main |
| O117 | rev 4 | J2 boss_roles_builder | todo: two Pack Flankers let loose at the rider's flanks | MEASURED: as O116; none of this name is a todo on main 4d7e88cd |
| O5 | rev 3 | B rider_field_builder | B SHOVE 5759c04 (addendum 008, rules 1 and 2, `rider.shoveWay`) and B CAMERA b72cf0d: built; MEASURED, both are in the trial tree `origin/agent/integration` (t22), neither on main | B SHOVE 5759c04 and B CAMERA b72cf0d are on main: MEASURED, `git merge-base --is-ancestor` of each against fa0ae7a1 |
| O212 | rev 3 | J boss_builder | J STEER 851aa70 (code 02ac195: a boss and a giant walk round a solid; a Charge with no run is not told): built; one red on its branch, the bed's ring test (goes with B CAMERA and A's line). MEASURED:  | J STEER 851aa70 is on main: MEASURED, an ancestor of fa0ae7a1 |
| O104 | rev 3 | J boss_builder | RINGSPOT e183bae is red on the bed alone | RINGSPOT e183bae is on main with B CAMERA and J STEER (MEASURED, ancestors of fa0ae7a1); the bed is green: the lead's trial t22, npm test exit 0 (STATED, 3:15 AM MT), and my run of fa0ae7a1 with PARTS 4, 0 failed (MEASURED, 3:15 to 3:22 AM MT) |
| O105 | rev 3 | J boss_builder | Skipped on main, 2 tests of the ring's slide in a fight: the switch `RING_SLIDES_OFF_PROPS` is off for t21 and on again with t22 (the lead's ruling, 12:56 AM MT) | MEASURED on fa0ae7a1: `RING_SLIDES_OFF_PROPS = true`, `src/sim/boss/index.ts` l.222; the two tests of the slide ran and passed in my run. The two halves for the switch off are O250 |
| O129 | rev 3 | L2 sample_mapper | The lord of land 8: not pushed yet (L2's mail of 3:05 AM MT: "I mail its rev in one line when it lands") | built: LORD 8 rev 1, the Dawn Archon, 6e8504fd on `agent/lords-2` (STATED by L2's mail, received between 3:24 and 3:25 AM MT: 259 files, 3,498 passed, 0 failed, 43 skipped; MEASURED: the head 2c3e1b1 holds fa0ae7a1). The landing is O214 |
| O240 | rev 3 | A contract_builder | Addendum 009 in the contract: `Solid.clearedAt?: number` and `FieldModule.clearSolids?(state, ctx, x, y, r): Solid[]`; `solidsOf(state)` leaves a cleared solid out. In CONTRACT 3 if its run has not pa | S5 is in the cut: MEASURED on `origin/agent/contract-3` 83b27c6f, `Solid.clearedAt?` and `FieldModule.clearSolids?` in `src/sim/contract/types.ts` and `modules.ts`; `solidsOf` leaves a cleared prop out (STATED by its README, last section). CONTRACT 3, not 3B. The landing is O1 |
| O203 | rev 3 | G screens_app_builder | `{goal}`: `menu.store.achievement_task` is named by no file of `src/ui` or `src/app` | the owner's word (G's mail, received between 3:26 and 3:27 AM MT, by reading the binders on `agent/screens` f70efe1e, no test run): `{goal}` is filled from `achievement.<deed>.task` by `src/ui/binders/store.ts` l.336, `outfitter.ts` l.244, `codex_achievements.ts` l.182 |
| O204 | rev 3 | G screens_app_builder | `{attack}`: `menu.codex.attack_name` is named by no file of `src/ui` or `src/app` | the owner's word (G's mail, received between 3:26 and 3:27 AM MT, by reading the binders, no test run): the Bestiary's binder lays each attack's name on the page's rows, `src/ui/binders/codex_bestiary.ts` l.191 on |
| O7 | rev 2 | B rider_field_builder | The cost of the two walks a tick while a wall stops a shove: not timed | done: timed on `agent/rider-field` 6a57ee2, 0.19 ms a tick in the mean against a step of 6.19 ms, 141 bodies (STATED by B's mail of 2:39 AM MT; not run here) |
| O63 | rev 2 | F scene_builder | Skipped on main, 1 test: "finds every key the wired scene carries in the register", while `parts/PARTS.json` is not in the tree | PARTS 3 c2435791 is on main; MEASURED on the merge of d8ad8b5b: `tests/scenes/level/parts.test.ts`, "finds every key the wired scene carries in the register", ran and passed |
| O91 | rev 2 | H riders_builder | The line `levels` of package.json (on its branch the command is `node bots/levels.mjs`) | MEASURED on d8ad8b5b: `package.json` l.33 is `"levels": "node bots/levels.mjs"` |
| O99 | rev 2 | I capture_replay_builder | The folder of the judged replays (its pick: a new top folder `judged/`), and the clips' lengths | answered by the lead's mail of 2:08 AM MT (the folder is `judged/`; the clips): STATED by `capture_replay_builder.md` l.24 (r2) |
| O124 | rev 2 | L1 lords_builder | The ring-lock measure of addendum 007, rule 8: "owed in one line after T21 LANDED" | done: 200 locks, LA1.10 to LA4.10, 50 seeds each (MEASURED by L1 on 8bffc41: `lords_builder.md` l.56, r2) |
| O134 | rev 2 | DATA pipeline_builder | DV15 is not on main: MEASURED on d3960359, `src/data/tables.json` is not in the tree | DV15 6079b13b is on main; MEASURED on d8ad8b5b: `src/data/tables.json` is in the tree |
| O148 | rev 2 | T1 tools_builder | The Phase 2 gate is not on main: MEASURED on d3960359, `tools/gate.mjs` holds PHASES 0 and 1; agent/gate 16a06c6 holds 0, 1, 2 | the gate is on main; MEASURED on d8ad8b5b: `tools/gate.mjs` l.44 holds PHASES 0, 1, 2 |
| O149 | rev 2 | T1 tools_builder | The package.json line `marks` | MEASURED on d8ad8b5b: `package.json` l.39 is `"marks": "node tools/marks.mjs"` |
| O166 | rev 2 | R1 phase1_mapper | PARTS 3 is not on main: MEASURED on d3960359, no `parts/`, no script `parts` | PARTS 3 c2435791 is on main; MEASURED on d8ad8b5b: `parts/` 2 files, the script `parts` at `package.json` l.45 |
| O177 | rev 2 | Q floors_builder | `sink.quality` is not in the contract | SEAM 2 1af14e7a is on main; MEASURED on d8ad8b5b: `src/contracts/world.ts` l.146, `readonly quality?: string`. Who sets it is O58 |
| O183 | rev 2 | Q sheets_builder | The flash: `lay` does not pass the sink's 11th word `add` | SEAM 2 1af14e7a is on main; MEASURED on d8ad8b5b: `src/contracts/world.ts` l.132, `add?: boolean` on `picture` (the scene's seam, not CONTRACT 3: STATED by the sheets builder's mail of 2:50 AM MT) |

## 4. The four sources, each as a list

### 4.1 Tests skipped or todo

MEASURED from 4:50 to 5:00 AM MT by `npm test` (the plan-values check, `tsc --noEmit`, `vitest run --reporter=json`) on `agent/parts` 4ed13699 (main `4d7e88cd` and the mapper's report file; no other difference: PARTS 4 is on main) in my sparse clone: exit 0; 346 files passed, 0 failed; 4743 tests, 4640 passed, 0 failed, 92 skipped, 11 todo. The lead's trial t26 of the same main: 346 files; 4,641 passed, 91 skipped, 11 todo (STATED, its mail of 4:49 AM MT): the same sum, one skip more here. Two of mine are skipped by the clone alone (the last two lines of the table), so one of the two is skipped in the lead's clone too; which: UNKNOWN to me (S1 reads it as `tests/tools/review.test.ts`, its report l.58). On fa0ae7a1 the count was 43 skipped; on d8ad8b5b, 34.

| Count | Tests | File | Why skipped | Row |
|---|---|---|---|---|
| 28 | In each of seven suites of the bed (the two of `run-away.test.ts`, `run-every-tick`, `run-purchases`, `run-wall`, `run-wide-block`, `run-wide`): "under the other order of module construction it gives the same hash ..." and the three of "a save at a checkpoint, written as text, read back and resumed by resumeSim, ends equal" | `tests/sim/integration/` | By design: the bed runs them for one rider and marks the rest skipped | O3 |
| 1 | "addendum 005, rule 7: the giant cries, and every cry that strikes with room under the cap brings helpers in", for the rider who steers straight away | `tests/sim/integration/run-away.test.ts` | By design: `rally` is false for that rider | O4 |
| 32 | "each weapon and each relic through the hand" (two tests a weapon) and "through the chest" (two a weapon), for Cinder Hatchets, Pyre Nova, Rime Glaive, Iron Snares, Rune Stones, Storm Falcons, Saint's Ray, Plague Mire | `tests/sim/cards/armoury.real.test.ts` | New on main with CARDS O55: `it.skipIf(!plays(id))`, until the weapon's file stands in `src/sim/weapons/registry.ts` | O294 |
| 8 | "the pick of the loan in a real ride (exact-rules E2)": "picked from the first hand, it takes a weapon slot at the first rank in its base form ...", for the same eight weapons | `tests/sim/cards/loan.real.test.ts` | As above (`loan in WEAPONS`) | O294 |
| 8 | "a chest fuses each fusion of the plan (exact-rules D3 to D6)": Stormward Snares, Frostfire Maelstrom, The Wild Hunt, Cathedral of Dawn, two tests each | `tests/sim/chests/fusions.real.test.ts` | As above (a fusion and both its parents in `WEAPONS`) | O294 |
| 8 | "the measure: plain" and "the measure: strong", each for the kiter, away far, away straight, and the kiter at the standard, "from the level's start to its last fight" | `tests/sim/boss/warlord-ride.test.ts` | By design: they run with `WARCHIEF_RIDES=1` | O295 |
| 2 | "SKIPPED until the Courtyard's eight pillars are in the data ...: on a Walled Courtyard every breakable is laid in ..."; "SKIPPED until CONTRACT 3 carries a solid laid for a time ...: a gem ..." | `tests/sim/field/pickups.test.ts` | Both are on main since T26 (DV16, CONTRACT 3); the tests are B's to open | O11 |
| 2 | "with the switch off, in the fight the ring locks round the knight where he is, a prop at its wall ..."; "with the switch off the ring of the warning and the shown spot are the knight's place, a prop at the wall or not" | `tests/sim/boss/ringspot.test.ts`, `ringshown.test.ts` | By design: the switch is on | O266 |
| 1 | "OWED: the real enemies note no departure yet, so Pestilence reads no death in the real loop and bursts into nothing" | `tests/sim/weapons/blight_curse.real.test.ts` | Paid: the enemies note departures on this tree, so the other arm runs | O25 |
| 1 | "reads the cut of the repo's own kit pieces (needs references/kit/parts/ in the clone; skipped without it)" | `tests/tools/review.test.ts` | The clone: `references/kit/parts/` is not checked out here | O153 |
| 1 | "every copy equals its source in research/round7/compose/layouts (skipped where research/ is not checked out)" | `tests/ui/carry.test.ts` | The clone: `research/` is not checked out here | O74 |

The same 92 by file (MEASURED): `ringshown.test.ts` 1, `ringspot.test.ts` 1, `warlord-ride.test.ts` 8, `armoury.real.test.ts` 32, `loan.real.test.ts` 8, `fusions.real.test.ts` 8, `pickups.test.ts` 2, `run-away.test.ts` 9, `run-every-tick.test.ts` 4, `run-purchases.test.ts` 4, `run-wall.test.ts` 4, `run-wide-block.test.ts` 4, `run-wide.test.ts` 4, `blight_curse.real.test.ts` 1, `review.test.ts` 1, `carry.test.ts` 1. The 7 of `tests/sim/rider/rise.test.ts` that were skipped on fa0ae7a1 ran and passed (O13, closed).

The 11 todo on main (MEASURED in the same run), each by name:

| Test | File | It says it waits on | Row |
|---|---|---|---|
| "relic_reliquary: % duration of eligible weapon effects and armed traps Iron Snares: its armed life is the row's times one and the relic's share" | `tests/sim/cards/relics.test.ts` | owed when the weapon stands in src/sim/weapons/registry.ts | O52 |
| "relic_reliquary: % duration of eligible weapon effects and armed traps Rune Stones: its stone life is the row's times one and the relic's share" | `tests/sim/cards/relics.test.ts` | owed when the weapon stands in src/sim/weapons/registry.ts | O52 |
| "relic_reliquary: % duration of eligible weapon effects and armed traps Plague Mire: its pool life is the row's times one and the relic's share" | `tests/sim/cards/relics.test.ts` | owed when the weapon stands in src/sim/weapons/registry.ts | O52 |
| "card M3, Fall Back (l.333 to l.342) touching any number of caltrop patches is one Graze at most once a second, on one shared clock (l.157, l.338)" | `tests/sim/boss/marksman.test.ts` | waits for the contract to carry lingering ground's clock | O120 |
| "the Runner's escape (l.542, l.543) the gate unbars in the ring wall and the Runner that got away is taken out, its helpers faded, the ring paid at runner.escape_payout_levels (l.542, l.543)" | `tests/sim/boss/runner.test.ts` | waits for CONTRACT 3 (ring.gates, bossEscaped) | O118 |
| "the Runner's escape (l.542, l.543) it steers round a solid block in its way to the gate, along the wall (l.542)" | `tests/sim/boss/runner.test.ts` | waits for CONTRACT 3 (field.raise, solidsOf) | O119 |
| "the Runner's loop (l.550, l.552) touching any number of caltrop patches is one Graze at most once a second, on one shared clock (l.157)" | `tests/sim/boss/runner.test.ts` | waits for the contract to carry lingering ground's clock | O120 |
| "the Warlord's loop (l.481, l.483) hangs back at Slow, keeping its distance from the rider (l.477)" | `tests/sim/boss/warlord.test.ts` | waits for the data to name warlord.keep_L | O115 |
| "the Warlord's loop (l.481, l.483) guards inside the banner's radius take warlord.banner_guard_share less damage, not while it is open (l.477, l.483)" | `tests/sim/boss/warlord.test.ts` | waits for the data to name the radius and for CONTRACT 3 (Enemy.takenMult) | O112 |
| "the Warlord's loop (l.481, l.483) a hasted guard moves one speed step faster (l.502)" | `tests/sim/boss/warlord.test.ts` | waits for CONTRACT 3 (the rally's link) | O113 |
| "the Warlord's loop (l.481, l.483) guards keep their distance and hold their attacks in the Warlord's tells, one guard attack at a time (l.485)" | `tests/sim/boss/warlord.test.ts` | waits for CONTRACT 3 (Enemy.holdAttackUntil) | O114 |

Of these waits, MEASURED on main 4d7e88cd: `warlord.keep_L` is named under `src/data`; `ring.gates`, `bossEscaped`, `field.raise`, `Enemy.takenMult`, `Enemy.holdAttackUntil` and `Hazard.again` are typed by CONTRACT 3. So no todo of the eleven waits on a landing any more: each waits on the owner named in its row. The `it.todo` and `.skip` lines on the owners' branches were counted for rev 1 and not counted again.

### 4.2 The stand-ins of the rules that name themselves

The search of rev 1 (`src/sim/`, `src/app/`, `bots/` on main for the word) was not run again on `4d7e88cd`. The rows: O16 O17 O18 O19 O20 O21 O41 O42 O43 O44. Held by name by the manager's ruling (BUILD-22, C.5): `src/ui/binders/level_up.ts` l.210 to l.220 (O291).

Named by their owners on branches, not on main: O23 O38 O39 O78 O92 O111 O128 O223 O264 O271.

### 4.3 The gaps of `work/PHASE-2-MAP.md` still open on main

MEASURED on `4d7e88cd` by `git ls-tree` and `git grep` (the second column). The third and fourth columns are the open rows of that gate line: built and waiting on the lead, and waiting on nothing.

| Gate line | Main 4d7e88cd holds | Built, waits on the lead | The owners' next work |
|---|---|---|---|
| M2, parts | `parts/` 2 files; the script `parts` in `package.json` | none | O62 |
| M4 | `replays/` 4 files (the ride is owed once on trial/t27: O89); `judged/` not there | O89 O94 | O95 |
| M5 | as M4 | O89 O94 | O92 O95 |
| M7 | `tests/ui/` 24 files; `tests/app/card-fit.test.ts` there | O67 O87 O292 | O66 O79 O188 O206 O291 |
| M8 | as M7 | none | O71 |
| M9 | `tests/sim/enemies/m9.test.ts` there | O109 O213 | O30 O39 O187 O298 O299 O300 |
| M10 | `src/sound/` 13 files | O90 O144 O145 O219 | O22 O26 O73 O201 O202 O217 O296 O306 |
| M11 | `src/app/save/` 13 files | O155 | O64 O88 O157 O208 O286 |
| M12 | `src/app/doorways/` there | O164 | O10 O73 O160 O161 O269 |
| M13 | `src/packs/` there; `tools/packs.mjs` there | none | O64 O206 O269 O285 |
| M15 | `tools/gate.mjs` there | none | O221 |
| plays | `src/sim/boss` 27 files, `src/sim/enemies` 22, `src/sim/weapons` 19, of them `src/sim/boss/lords` 15; `src/world/` 26 files, `src/world/floors` there; `public/assets/` 5 files | O67 O93 O109 O213 O243 O256 O307 | O8 O9 O14 O28 O30 O35 O60 O62 O64 O65 O68 O86 O106 O118 O211 O242 O251 O252 O255 O265 O268 O270 O274 O287 |
| judged | the tools (`npm run view`, `npm run walk`); 0 of 70 views set (O97) | O98 O101 | none |

M6: UNKNOWN (O96).

### 4.4 CONTRACT 3 is on main; what the cut left; what waits for CONTRACT 4

CONTRACT 3 83b27c6f is on main 4d7e88cd (MEASURED by ancestry). What each owner fills is section 2.5; the three flips that wait (picks 7, 8 and 10: `AnyShape`, `PickupKind`, a null weapon, with `EVENT_TYPES`) are CONTRACT 3B and O250. CONTRACT 3A 6ac00561 (A, `agent/contract-3a`) is in trial t27; I did not read what it holds. STATED by the README, "what was not cut": G4 stays in the director's bag (O41, not owed); E9, R8 and R9 wait for contract 4; B11's word for the Herald's stance comes with its card (O6: built in B INSIDE). No row of this file waits on CONTRACT 3 any more.

CONTRACT 4: 7 rows wait on it (O43 O44 O48 O158 O199 O275 O297). Its asks are kept in `work/CONTRACT-3-ASKS.md`, rev 23, section 7.1: N1 to N3 (F's: the blow's way, a prop's break, `pos` on `riderHit`), and new in rev 23: N4 (J: a word for a signature's neutral ground, R26; A's lean `BossFight.grounds?`), N5 (J2: a boss sends helpers to a place, harmless while they walk: `Enemy.goTo?` and `Enemy.harmlessUntil?`), N6 (J2: a boss stands a helper still until a tick: `Enemy.pausedUntil?`). Rows that name no line of ASKS and may be CONTRACT 4's by the rule of 2:35 AM MT: O19.

## 5. What was read

For rev 5 no report was read whole. Read: the lead's mail of 5:17 AM MT; the answers of D, D2, F, G3, B, V1, J, H, T1 and G to my questions (received 5:20 to 5:24 AM MT; each is named in its row, STATED by its sender unless the row says MEASURED); and, to write my picks, single lines of the newest pushed reports (heads fetched at 5:18 AM MT), named in the rows by their line. The table below is rev 4's, word for word (`2de657e8`): the head of each report read for rev 4, with what it held at 5:02 AM MT. (r4) in a row is a line of the head in its third column.

| Report | Branch | Head read (rev 4) | Head read (rev 3) | Holds |
|---|---|---|---|---|
| `work/reports/bodies_builder.md` | `agent/world-bodies` | `7d0cdb5f` | `e01561a` | T26 |
| `work/reports/boss_builder.md` | `agent/boss` | `b062f122` | `401f451` | T26 |
| `work/reports/boss_roles_builder.md` | `agent/boss-2` | `b8a5caf8` | `401f451` (`agent/boss`) | T26 |
| `work/reports/capture_replay_builder.md` | `agent/capture` | `026e81b6` | `47ac0ba` | T26 |
| `work/reports/cards_chests_builder.md` | `agent/cards-chests` | `1f2bdad5` | `2eb1655` | T23 |
| `work/reports/core_math_builder.md` | `agent/sound` | `cdd9dcfc` | `96a231b` | T26 |
| `work/reports/effects_painter.md` | `agent/world-effects` | `5a1c581a` | `3ad0a13` | T26 |
| `work/reports/elites_builder.md` | `agent/elites` | `9870fddb` | `ef46f02` | T26 |
| `work/reports/enemies_builder.md` | `agent/enemies` | `3330c489` | `d41274a` | T26 |
| `work/reports/floors_builder.md` | `agent/world-floors` | `322c7f79` | `a68541e` | T26 |
| `work/reports/giants_painter.md` | `agent/world-giants` | `0c28c746` | not there | T26 |
| `work/reports/kit_builder.md` | `agent/world-kit` | `5d5b8ad3` | `3e7cced` | T23 |
| `work/reports/knight_painter.md` | `agent/world-rider` | `091750a6` | not there | T26 |
| `work/reports/lords_builder.md` | `agent/lords` | `5b2907c0` | `e42b8d8` | T26 |
| `work/reports/marks_painter.md` | `agent/world-marks` | `2afb1c66` | `bcd0e78` | T23 |
| `work/reports/phase1_mapper.md` | `agent/parts` | `4ed13699` | `c8169f8` | T26 |
| `work/reports/pipeline_builder.md` | `agent/data-views` | `d30a6ea3` | `d79eb59` | T23 |
| `work/reports/rider_field_builder.md` | `agent/rider-field` | `178c0b73` | `c7c22e8` | T26 |
| `work/reports/riders_builder.md` | `agent/riders` | `a3d9c253` | `bd6b503` | T26 |
| `work/reports/sample_mapper.md` | `agent/lords-2` | `c4a73026` | `2c3e1b1` | T26 |
| `work/reports/sandbox_prober.md` | `agent/packs` | `985b1a4d` | `dfeb060` | T26 |
| `work/reports/scaffold_builder.md` | `agent/saves` | `116394c4` | `4884584` (`agent/signs-b`) | T23 |
| `work/reports/scene_builder.md` | `agent/scene-18` | `e544aef6` | `070ea73` (`agent/scene`) | T26 |
| `work/reports/screens_app_builder.md` | `agent/screens` | `1f5ec825` | `4144586` | T23 |
| `work/reports/screens_helper_2.md` | `agent/screens-2` | `90f58441` | `4144586` (`agent/screens`) | T26 |
| `work/reports/screens_helper_3.md` | `agent/screens-3` | `bbdca671` | `4144586` (`agent/screens`) | T26 |
| `work/reports/sheets_builder.md` | `agent/world-sheets` | `017e890e` | `c92164d` | T23 |
| `work/reports/tools_builder.md` | `agent/gate` | `54d73db5` | `1cefbd6` | T26 |
| `work/reports/weapons_builder.md` | `agent/weapons` | `ba4a773a` | `430c866` | T26 |
| `work/reports/weapons_helper.md` | `agent/weapons` | `ba4a773a` | `6376fe8` (`agent/weapons-2`) | T26 |

30 reports. New since rev 3: `giants_painter.md`, `knight_painter.md`. A and the lead have no report file of their own that I found. Mails read for this rev (STATED by their senders): the lead's of 3:32, 3:45, 4:17 and 4:49 AM MT; H (3:50), the bodies (4:01), J and J2 (received between 4:10 and 4:13), the data agent (4:28), the tools agent (4:31), S1 (5:00).

## 6. What I did not do

- Of the reports I read the NOT DONE sections and the blocks dated after rev 3 (about 480 KB of text is new since rev 3; it was not read line by line). A thing an owner listed as not done in an older block and did not repeat is not here; a thing an owner built since and says only in a block I did not read still stands open here.
- Rows that carry no `*` were not read again: their words and lines are of rev 1's, rev 2's or rev 3's heads. 223 of the 265 open rows carry none.
- Section 2.5's counts say a word is named in a folder, not that the fill is done: I read no code of the fills.
- I did not run the Phase 2 gate on `4d7e88cd` (it is T1's order, GATE T26: O221): the gate lines of the rows are read from `kit/07-QUALITY-BAR.md` and the gate's printed lines in `work/reports/tools_builder.md`, not from a run.
- I ran the whole test once, on `agent/parts` 4ed13699 in a sparse clone (two tests skip by the clone), not on main's bare tree and on no owner's branch. I did not read trial t27's tree beyond the ancestry of the eleven revs.
- A row that says "built" on a branch is STATED by its owner's report, mail or commit subject unless it says MEASURED.
- The answers to the 2.7 questions are STATED by their senders; I checked two against main (O50's `host.unlink`, O189's seven screens) and no other. The owners were not mailed their rows again (the order of 2:35 AM MT said once).
- Rev 5 is made on the main of rev 4: no report was read whole for it, section 4.1's run is rev 4's (4:50 to 5:00 AM MT), and BUILD-24's text was not read (the rows hold the lead's words for it).
- The manager's rulings of BUILD-22 have a row only where a report or the lead's mail says a line is still owed (the rows that begin "BUILD-22"); the rulings an owner's report says are built (B's gem line, L2's F3 and G7, E's Hart, Q6's pair on land 8, S1's S020 and S021, the data's gems and Bestiary words, L1's 2 of 469) have none, and I did not check each against its ruling.
- The stand-ins of the pictures (the scene's and the screens' boxes) are the register's lines, not rows here.
