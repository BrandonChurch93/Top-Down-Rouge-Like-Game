# Report of core_math_builder (newest on top)

## SOUND 2 (BUILD-19 and the loop rule), Dec 3, 2026, Mountain Time

Branch `agent/sound`, main f878077 merged in (a merge, no rebase). New files, and files of mine that are not on main
(`src/sound/engine.ts`, `count.ts`, `index.ts`, the tests); `src/sound/cues.ts` and `src/app/core.ts` are untouched
(that swap waits for T21 LANDED). src/data/MANIFEST.json did not move. ElevenLabs: 0 calls; no sound file.

### MEASURED on 4ded049 (Dec 3, 1:38 AM MT)

- `npm test`: exit 0. The plan-values check and `tsc --noEmit` passed; vitest: 168 files passed, 0 failed; 2,248 tests passed, 0 failed, 33 skipped.
- `npm run build`: exit 0. dist/ holds 698 files, 13,674,818 bytes; 0 paths that are not relative; 0 outside addresses.
- `npx vitest run tests/sound`: 3 files, 35 tests passed (pairing 4, engine 19, count 12).
- The commit after 4ded049 (93b1117) adds this section and two comments in `src/sound/engine.ts` (a PICK, a NOT DONE).

### MEASURED on 93b1117 (Dec 3, 1:43 AM MT); the head after it adds only lines of this file

- `npm test`: exit 0. The plan-values check and `tsc --noEmit` passed; vitest: 168 files passed, 0 failed; 2,248 tests passed, 0 failed, 33 skipped.
- `npm run build`: exit 0. dist/ holds 698 files, 13,674,818 bytes; 0 paths that are not relative; 0 outside addresses.

### MEASURED: H's table reads the counter (Dec 3, 1:44 AM MT)

- In a scratch branch of my clone, never pushed and deleted after: origin/agent/riders f568046 merged with 93b1117 (no conflict). `node bots/probe.mjs --levels LA1.1 --windows wide --rider expected --seeds 1 --out tmp/probe-try.md`: `probe: PASS`, 1 ride, 15.3 s.
- The table's section `The sound cues fired (M10)` reads: `The map: src/sound/count.ts, SoundCounter (last commit 93b1117), with CUES_OF_TODAY of src/sound/pairing.ts; the list is cueOrder of src/data/sound.json. 64 cues fired in 1 rides, of 353 the rules of today can fire, of 1356 in the sound list.` The record out/work/bots/probe-part.json holds `cues` with 64 ids (E027 3,633 askings in that one ride; W061 7,570).
- STATED (read by `git ls-tree origin/agent/riders src/sound/`): H's own tree at f568046 holds only `src/sound/cues.ts`, so on its own tree H's probe still reads Phase 1's table; its bots/probe.mjs l.58 turns to my counter by itself as soon as `src/sound/count.ts` is in the tree (my branch merged into H's, or landed on main).
- UNKNOWN: the count over the rides of the 80 levels (`npm run levels` is H's, not yet on origin/agent/riders).

### 1. A loop that already sounds (the lead, 1:04 AM)

- `src/sound/loops.ts` (new): `isLoop(cue)` reads the data's column `loop` (83 loops in src/data/sound.json: B 26, S 17, A 16, E 9, W 6, M 4, X 3, D 1, R 1), `LOOP_CUES`, and `Loops`: the loops asked for and the one voice of each.
- `src/sound/engine.ts`: `fire(cue)` of a loop asks for it and gives it one voice; a firing while it sounds starts no second one. `stop(cue)` ends it; `sounding(cue)` says if it has its voice. The voice has `loop` set.
- The test on the engine's own graph: tests/sound/engine.test.ts, `a loop that already sounds` (8 tests). Among them: 1,000 firings of E027 make one voice in the graph; the rules' own asking (made events of `enemySpawned.form` through `SoundCounter`) counts every asking and the graph holds one voice; a cue played once has a voice for each firing; a stop and a new firing start it once more.
- The count does not change (Q2): a loop is counted at every event that starts it.
- PICK 16 (SOUND.md l.15, l.414; src/sound/engine.ts at `fire`): one voice a loop; an asking before the tap or before the cue has a buffer is remembered and gets its voice when it can sound; under a cover a loop runs on unheard below the silent master and is back with the sound; a cue played once is dropped under a cover (its moment is past).
- NOT DONE: nothing calls `stop(cue)`. The pairing names what starts a cue; what ends each of the 83 loops is in its row's own words (SOUND.md l.248 `it stops when input stops`) and most ends wait on CONTRACT 3 (a body gone from the field, the rider at rest). Until then a loop that started sounds to the run's end; with no buffer today nothing is heard of it.
- NOT DONE: the loop points of SOUND.md l.215 (`between two loop points that a build script measures`), and `only the playing music track is held decoded`: both wait for files.

### 2. The reader for H, and the list held at 1,356 (BUILD-19)

- The list of every cue my code may fire from a ride: `CUES_OF_TODAY` (353). All the heard things: `CUE_IDS` (1,356).
- The counter a headless ride reads: `new SoundCounter(start)`, `begin()`, `event(e)`, `counts()`; or `cueCounts(events, start)`. One counter a ride.
- New: `reachOf(counts)` in `src/sound/count.ts` gives `{ fired, notReached, outside }`: what fired, what of the 353 the rides did not reach (to be named), what fired outside the list (must be empty).
- Held at 1,356 with the music once: tests/sound/count.test.ts, `the heard things are the cues of the sound list, each once, and every music line is one of them, counted once` (MEASURED: passes; 1,356 ids, no id twice, all 24 music ids among them).
- Mailed to /root/riders_builder at 1:35 AM MT.

### 3. The cues no ride can reach headless, and what fires them

A ride sends only the events of the rules. 81 cues have no trigger among them today and none in CONTRACT 3: the
app's 61 and the scene's 20. MEASURED: counted from src/sound/pairing.json. STATED: the words under "What fires
it" are my reading of each cue's `plays_when`. The app's are reached by the walk of the screens (I's
`npm run walk`), once `src/app/core.ts` counts through `SoundCounter.signal` (after T21 LANDED); the scene's by
the scene, when a prop that sounds is in view (S2 of the map).

| Trigger | What fires it | Cues | The cues (key) |
|---|---|---|---|
| `scene.propInView` | a prop of the scene that sounds is in view (key: the cue itself, a PICK) | 20 | A009, A010, A011, A012, A013, A014, A015, A016, A017, A018, A019, A020, A021, A022, A023, A024, A025, A026, A027, A028 |
| `app.screen` | a screen is shown (key: the screen) | 11 | A063 (title), A063 (main), A064 (upgrades), A065 (stable), S024 (victory), S026 (defeat), S027 (title), S028 (map), S029 (store), S032 (ending), S033 (credits) |
| `app.mountWon` | a mount is won (key: the mount, or any) | 11 | M014 (mount_destrier), M015 (mount_giant_boar), M016 (mount_war_wolf), M017 (mount_aurochs), M018 (mount_sabre_cat), M019 (mount_war_bear), M020 (mount_wingless_drake), M021 (mount_ninth), M022 (mount_gryphon), S030 (*), U033 (*) |
| `app.stablePick` | a mount is chosen in the stable (key: the mount) | 9 | M014 (mount_destrier), M015 (mount_giant_boar), M016 (mount_war_wolf), M017 (mount_aurochs), M018 (mount_sabre_cat), M019 (mount_war_bear), M020 (mount_wingless_drake), M021 (mount_ninth), M022 (mount_gryphon) |
| `app.bestiaryReveal` | the bestiary shows a new entry | 1 | R001 |
| `app.weaponRevealed` | a weapon is shown for the first time | 1 | R003 |
| `app.chestShow` | a beat of the chest reward screen (key: the beat) | 8 | R004 (skip), R005 (ready), R014 (lid), R015 (rise), R016 (lock), R019 (peakThree), R020 (peakFive), R021 (summary) |
| `app.readyMark` | the ready mark comes up on a card | 1 | R006 |
| `app.goldCount` | the gold counts up (key: in the run, at the end) | 2 | R017 (run), R018 (end) |
| `app.evolveShow` | a beat of the evolution show (key: the beat) | 2 | R024 (beam), R025 (card) |
| `app.resultsLine` | a line of the results screen (key: the line) | 3 | R030 (won), R031 (stat), R032 (goldLost) |
| `app.landOpens` | a land opens on the map | 2 | S031, U034 |
| `app.pause` | the pause is opened | 1 | U001 |
| `app.resume` | the pause is left | 1 | U002 |
| `app.notice` | a notice is shown | 1 | U003 |
| `app.focusMove` | the focus moves | 1 | U008 |
| `app.press` | a control is pressed (key: its kind) | 9 | U009 (gold), U010 (iron), U011 (tab), U012 (toggleOn), U013 (toggleOff), U014 (slider), U015 (back), U017 (locked), U027 (plinth) |
| `app.panelOpens` | a panel opens | 1 | U016 |
| `app.saveFailed` | a save failed | 1 | U018 |
| `app.taskDone` | a task is done | 1 | U019 |
| `app.destructiveConfirm` | a destructive act is confirmed | 1 | U020 |
| `app.purchase` | a purchase of the Store or the upgrades (key: its kind) | 4 | U021 (buy), U022 (upgrade), U023 (refund), U035 (pack) |
| `app.equip` | a thing is put on (key: its kind) | 3 | U024 (look), U025 (starter), U026 (mount) |
| `app.newMark` | a new mark is shown | 1 | U028 |
| `app.codex` | the codex (key: opened, an entry) | 2 | U029 (open), U030 (entry) |
| `app.select` | a land or a level is chosen on the map | 2 | U031 (land), U032 (level) |

- M014 to M022 (the mount's voice) are in the table and in the 353 both: a ride reaches them only at a death on that mount (`runEnded.mount`), the screens at `app.mountWon` and `app.stablePick`.
- STATED, to be measured by H's table: a rider who lives never reaches the cues of a death: M013, S025, M014 to M022 (`runEnded`, death), U006 (`revivePrompt`), R027 (`revived`). `reachOf(counts).notReached` names them and every other cue of the 353 the 80 rides do not reach.
- The other 922 that wait have a stand-in trigger of CONTRACT 3 (the list in the section below); no ride reaches them until A cuts it.

## SOUND, wave 0 (S1 of work/PHASE-2-MAP.md), Dec 3, 2026, Mountain Time

Branch `agent/sound`, from main 7d93ec3d. New files only; `src/sound/cues.ts` is untouched. Nothing outside
`src/sound/`, `tests/sound/` and this file was written. src/data/MANIFEST.json did not move.

### MEASURED on the code of feaeaab (Dec 3, 1:03 AM MT)

- `npm test`: exit 0. The plan-values check and `tsc --noEmit` passed; vitest: 163 files passed, 0 failed; 2,213 tests passed, 0 failed, 32 skipped.
- `npm run build`: exit 0. dist/ holds 698 files, 13,669,782 bytes; 0 paths that are not relative; 0 outside addresses.
- `npx vitest run tests/sound/`: 3 files, 25 tests passed (pairing 4, count 10, engine 11).
- My clone is sparse: tests/bots/ read research/round8/model/balance_model_corrected_output.txt, so I added that one folder (7 files, 129 KB) to my sparse checkout. Without it 5 files of tests/bots fail to load; that is of the clone, not of the branch.

### What it holds

| File | What it is |
|---|---|
| `src/sound/triggers.ts` | The names of what fires a cue: `TRIGGERS` (name to source and key), `Signal`, `Pair`. Four sources: `rules` (an event of today's 34, or the run's start), `contract3` (stand-in names for the asks of CONTRACT 3), `app`, `scene`. |
| `src/sound/pairing.json` | All 1,356 cues, one a line: `"<cue id>": [{trigger, key}, ...]`. `*` in a part of a key: any. Made, never mended by hand. |
| `src/sound/pairing.ts` | `pairing`, `CUE_IDS`, `cuesOf(signal)`, `sourcesOf(cue)`, `cuesFrom(source)`, `CUES_OF_TODAY` (the list), `cuesWaiting()` (the list without). |
| `src/sound/signals.ts` | `signalsOf(event, memory)`, `signalsOfStart(memory, start)`, `newMemory(start)`: from an event of the rules to the signals in it. It remembers body ids, boss cards, weapons carried and levels earned from the events themselves: no state of the rules, no clock, no stream. |
| `src/sound/count.ts` | The riders' one function `cueCounts(events, start)`, and `SoundCounter` (begin, event, signal, counts) for a count event by event. Imports nothing of the app or the browser. |
| `src/sound/engine.ts` | `SoundEngine`: Web Audio buffers only, `tap()` to start, `cover(why)` and `uncover(why)` (the gate), `hold(cue, buffer)`, `fire(cue)`. It holds no buffer today, reads no file, calls no address, reads no clock. The app hands it the maker of the audio context. |
| `src/sound/index.ts` | The door. |
| `tests/sound/gen/pairing-gen.ts` | The maker of pairing.json: reads the cues of src/data/sound.json, the member rows of game-plan/sound/coverage.tsv and the ids of the catalogue. A stand-in until the data agent's view (asked of /root/pipeline_builder) is on main. |
| `tests/sound/pairing.test.ts` | Makes the pairing again and holds the file to it. To write the file: `SOUND_PAIRING_WRITE=1 npx vitest run tests/sound/pairing.test.ts`. |
| `tests/sound/count.test.ts`, `events.ts`, `ride.ts` | The proof of the counts: made events of all 34 event names, and two whole runs of the first level. |
| `tests/sound/engine.test.ts` | The engine; `M12.9: covers the screen and uncovers it, with the sound back` (the title the gate of /root/tools_builder reads). |

### The proof asked for

MEASURED by `npx vitest run tests/sound/` (the numbers below are printed by tests/sound/count.test.ts or
counted from src/sound/pairing.json, which tests/sound/pairing.test.ts holds to its maker):

- Cues of the data: 1,356 (the 24 music lines are among them: S001 to S008, S018 to S033). Cues paired with a named trigger: 1,356. Cues with none: 0.
- Cues that an event of today's contract (or the run's start) fires: **353**. Cues that wait: **1,003** (only CONTRACT 3: 922; only the app: 61; only the scene: 20; mixed: 0).
- No cue fires that the list (`CUES_OF_TODAY`) does not name: held over made events of all 34 event names (every one of the 353 is reached by made events through `cueCounts`, and nothing outside the 353 is), and over two whole runs of land 1, level 1 on the modules of today (the integration bed's riders, seed 20261202): the scripted rider, 2,255 events, 30 cues fired, the run ended by a death; the rider who steers every tick, 13,060 events, 51 cues fired, one boss killed, the run ended by a death. In both, no hit was on a body the sound did not know by its spawn.
- STATED, not held by a test: that the 353 are the right 353. The pairing is a reading of each cue's `plays_when` (the PICK of Phase 1, work/PHASE-1-MAP.md 6.1, carried on).

By group (all, of today): A 65, 26; B 696, 196; D 170, 12; E 105, 36; L 81, 8; M 22, 13; P 14, 10; R 32, 13; S 33, 21; U 35, 2; W 79, 9; X 24, 7.

Cues by trigger (a cue with two triggers is counted under both):

- rules: bossKilled 75, bossOpen 62, enemyHit.body 39, enemySpawned.body 32, runBegins.land 17, ringLocked 14, enemyKilled.body 14, ringLocked.land 10, runEnded.mount 9, pickupCollected 9, bossKilled.land 8, bossWarning.land 8, enemyKilled.weapon 6, mutationStage 6, runEnded 5, eliteArrived 4, toolUsed 3, weaponCarried 3, enemyHit.weapon 3, enemySpawned.form 2, chestDropped 2, enemyHit.guarded 2, riderHit 2, fused 2, riderHealed 2, fieldCleared 1, eliteReturned 1, eliteWithdrawn 1, enemyHit.form 1, enemyKilled.form 1, handOpened.chain 1, handOpened 1, handPicked 1, chestRedrawn 1, handSkipped 1, chestOpened 1, chestCollected 1, evolved 1, revived 1, bossWarning 1, revivePrompt 1, runBegins 1, enemyHit.crit 1, enemyHit.smite 1
- contract3 (stand-in names): attackBeat 620, bossBeat 121, weaponFired 81, enemyBeat 21, lordPhase 17, lordKilled 11, riderBumped.land 8, lordWarning 8, statusLaid 6, runnerBeat 5, runnerEscaped 4, riderBumped 3, riderMoved.mount 3, riderMoved 3, lordRingLocked 2, bossWarning.dread 1, hazardEnded 1, eliteArrived.veteran 1, riderTurned 1, pickupCollected.size 1, freezeEnded 1, propBroken 1, itemDropped 1, auraEnded 1
- app: app.mountWon 11, app.screen 10, app.stablePick 9, app.press 9, app.chestShow 8, app.purchase 4, app.resultsLine 3, app.equip 3, app.goldCount 2, app.evolveShow 2, app.landOpens 2, app.codex 2, app.select 2, app.bestiaryReveal 1, app.weaponRevealed 1, app.readyMark 1, app.pause 1, app.resume 1, app.notice 1, app.focusMove 1, app.panelOpens 1, app.saveFailed 1, app.taskDone 1, app.destructiveConfirm 1, app.newMark 1
- scene: scene.propInView 20

### The list: the 353 cues of today

A001-A008 A029-A030 A032-A033 A035-A036 A038-A039 A041-A042 A044-A045 A047-A048 A050-A051 A053-A054 B001-B003 B005 B009 B015 B018 B025-B026 B032 B035 B038 B044 B053 B061 B068 B072 B078-B079 B084 B099 B109-B110 B113 B124 B167 B173-B174 B178 B180 B186-B188 B194-B195 B202 B206-B207 B211-B212 B216-B217 B220 B229 B234-B235 B238 B240 B243-B244 B255 B259 B265 B270-B271 B274 B286-B287 B290 B297 B307 B310 B318 B322 B327 B331 B335 B337 B340 B343 B348 B351-B354 B360-B361 B371 B380-B381 B384 B390 B398-B399 B401 B403 B408 B413 B415 B418-B419 B424-B425 B434-B436 B447-B450 B455-B488 B490 B494-B502 B504-B506 B508-B520 B522-B524 B526-B537 B548 B579 B595 B612 B618-B628 B640 B655 B662 B694-B696 D002-D005 D010 D027 D044 D062 D082 D103 D123 D144 E001-E030 E033 E050-E051 E076-E077 E087 L003-L006 L072-L074 L077 M010-M022 P001 P003-P010 P012 R002 R007-R013 R022-R023 R026-R027 R029 S001-S019 S023 S025 U006-U007 W008 W043 W047 W049 W061-W064 W070 X001-X006 X022

### The list without: the 1,003 that wait

Only CONTRACT 3 (922):

A031 A034 A037 A040 A043 A046 A049 A052 A055-A062 B004 B006-B008 B010-B014 B016-B017 B019-B024 B027-B031 B033-B034 B036-B037 B039-B043 B045-B052 B054-B060 B062-B067 B069-B071 B073-B077 B080-B083 B085-B098 B100-B108 B111-B112 B114-B123 B125-B166 B168-B172 B175-B177 B179 B181-B185 B189-B193 B196-B201 B203-B205 B208-B210 B213-B215 B218-B219 B221-B228 B230-B233 B236-B237 B239 B241-B242 B245-B254 B256-B258 B260-B264 B266-B269 B272-B273 B275-B285 B288-B289 B291-B296 B298-B306 B308-B309 B311-B317 B319-B321 B323-B326 B328-B330 B332-B334 B336 B338-B339 B341-B342 B344-B347 B349-B350 B355-B359 B362-B370 B372-B379 B382-B383 B385-B389 B391-B397 B400 B402 B404-B407 B409-B412 B414 B416-B417 B420-B423 B426-B433 B437-B446 B451-B454 B489 B503 B507 B521 B525 B538-B540 B542-B544 B547 B552-B561 B563-B578 B580-B594 B596-B611 B613-B617 B629-B639 B641-B654 B656-B661 B663-B693 B697-B706 D001 D006-D009 D011-D026 D028-D043 D045-D061 D063-D081 D083-D102 D104-D122 D124-D143 D145-D170 E031-E032 E034-E049 E052-E075 E078-E086 E088-E105 L001-L002 L007-L071 L075-L076 L078-L081 M001-M009 P002 P011 P013-P014 R028 S020-S022 U004-U005 W001-W007 W009-W042 W044-W046 W048 W050-W060 W065-W069 W071-W079 X007-X021 X023-X024

Only the app (61):

A063-A065 R001 R003-R006 R014-R021 R024-R025 R030-R032 S024 S026-S033 U001-U003 U008-U035

Only the scene (20): A009-A028

### PICKS (15; each marked `PICK` in the code with its plan line, but for 12 to 15, which are of the whole design)

1. A fusion's fall takes the finish of its first parent (game-plan/SOUND.md l.408 to l.413 name six finishes and no fusion). tests/sound/gen/pairing-gen.ts.
2. A prop's gold (the field's line `breakable`) sounds as a coin, P004 (SOUND.md l.1463). pairing-gen.ts.
3. P003, the flood of gems, is fired by the Rallying Horn taken, a boss killed, and the run cleared (SOUND.md l.1462 names the three moments; the rules send no event for many gems at once). pairing-gen.ts.
4. S023 is fired by the run's end by a clear, not by fieldCleared as src/sound/cues.ts has it (SOUND.md l.1706: "At the last kill of levels 1 to 9, as the gems sweep in before Victory"; fieldCleared is the field's clearing at a boss warning, src/sim/boss/index.ts). The one difference from Phase 1's 25 pairings; tests/sound/count.test.ts holds the other 24.
5. L003, the elite's arrival, sounds at eliteArrived and at eliteReturned (SOUND.md l.500). pairing-gen.ts.
6. A boss's own moment that no attack's beat carries (121 cues: signature and counter moments, Dread looks) is keyed by the cue's id on the stand-in `bossBeat` (SOUND.md section 6.6, l.580 on). pairing-gen.ts.
7. A drawn prop in view is keyed by the cue's id until the scene names its props (SOUND.md l.1564 on). pairing-gen.ts.
8. A guarded hit sounds as the guard (E050, E051) and not as the body struck (game-plan/ENEMIES-behaviours.md l.163; the contract's note on enemyHit). src/sound/signals.ts.
9. A removal the rider did not earn (`credit` false) is no fall (SOUND.md l.1073, B490: "no kills are added"). signals.ts.
10. A hand that opens with no level earned since the hand before it is the next of a chain, R002 (SOUND.md l.1520). signals.ts. Not seen in the two runs: UNKNOWN whether the rules send levelEarned as this reading needs.
11. The gate: the master volume goes to nothing under a cover and back to the setting's share after, and a sleeping context is woken (game-plan/STORES.md l.176 says "silences and restores", not how). src/sound/engine.ts.
12. A loop (the horde E027, a boss's walk, a weapon carried) is counted at each event that starts it: the count of E027 is the count of regulars spawned (2,357 in the long run). The engine will need "is it sounding" when a file exists; the count does not.
13. A cue the plan limits by a thing the event does not say is fired at every event: the boss flinch "each heavy hit" (B003, B434, B435, SOUND.md l.586), a lord's "not on every hit" (D010 and its seven like).
14. The run's beginning (U007, the land's bed A001 to A008, the land's track S001 to S008, the ground M010, the starter's loop) is told from the RunStart and counted by `cueCounts`, since no event of the rules says a run began.
15. The boss fight music S018 and the ring wall of the land sound at every ringLocked; a lord's ring (S020, S021) waits for the fight's kind (ask 5j).

### Asked of others

- /root/phase1_mapper (CONTRACT 3, ask 5; two mails, 12:36 AM and 12:45 AM MT): keep, as seven lines 5a to 5g, then 5h to 5k: weaponFired, statusLaid, attackBeat (one event with ask 2's tell), riderMoved, riderTurned, riderBumped, enemyBeat, hazardEnded, propBroken, itemDropped, freezeEnded, lordPhase, lordKilled, the Runner's beats, bossBeat, auraEnded, and three flags on events of today (gem size, veteran, Dread) with the fight's kind. The names in triggers.ts are stand-ins: I re-key pairing.json when A cuts.
- /root/pipeline_builder (12:37 AM MT): one view, a cue to `fires: [{trigger, key}]`, with the trigger names above. When it is on main, pairing.ts reads it and pairing-gen.ts goes.
- /root/riders_builder and /root/tools_builder (12:53 AM MT): the function and the test title, told.

### Not done

- The app does not call any of this yet: src/app/core.ts still counts with src/sound/cues.ts (not mine to edit before T21 LANDED). The swap is `new SoundCounter(start)` for `SoundCounts`, with the app's moves sent as `counter.signal({trigger: 'app.pause', key: ''})`.
- No screen sends an `app.*` signal and no scene sends `scene.propInView`: 81 cues wait on G and F.
- The engine is not made by the app (no tap wired, no cover wired to an ad or to the page's visibility; the setting audio_mute_background is not read).
- The 121 `bossBeat` cues and the 620 `attackBeat` cues are keyed by words of the plan (a kit card's name, a lord's attack heading); UNKNOWN until CONTRACT 3 whether the rules will carry the same words.
