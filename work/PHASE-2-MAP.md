# Phase 2 map: Engine and blockout

Written by the mapper (`/root/phase1_mapper`) on Dec 3, 2026, from 11:58 PM MT Dec 2 on, for the lead. Measured on main `a57249e2` in a sparse clone (node v20.20.2, `npm ci` clean), between 12:00 AM and 12:20 AM MT.

Labels: MEASURED = I ran it or read the code and data here; STATED = a file says so (named); UNKNOWN = not measured, with the reason.

The order of Phase 2 is `kit/08-BUILD-ORDER.md` l.94 to l.121. The gate is l.120: "M1 to M13 and M15 green; the blockout plays from the deployed address, or from the build machine's own server while the address waits on Brandon with the question to him logged (HOUSE-RULES 22); every part registered; judged list written."

A note on this clone (MEASURED): it is sparse. `npm run data` and `tests/bots/` need files outside `src/`: `research/round7/compose/rules.json`, `styles.json`, `icons.json`, `references/kit/kit_parts.json` and `research/round8/model/`. Without them the data command exits 1 naming them and four test files fail with ENOENT. With those five paths added (single files, no folder checked out whole but `research/round8/model/`), both run. This is a fact of my clone, not a fault of main.

## The three findings that set the size of Phase 2

1. MEASURED: of the 80 levels the data holds, 1 rides to a clear today (LA1.1). One more reaches an end by death (LA7.9, the all-upgrades rider, dead at 3:30 of the wave clock, before its first fight). The other 78 throw: 49 at a boss fight the boss module does not hold, 29 at an enemy attack card the enemies module cannot read (section 2.1).
2. MEASURED: M4 is red on main today. `npm run replay` exits 1, 0 of 3 replays: the three committed replays were recorded on data set `a357511949200c4d...` and the data set of main is `c6ca5081b4373961...`. `bots/out/LA1.1.md` carries the same old data set in its header, so the committed table of M5 is stale too.
3. MEASURED: seven of the fifteen measures have no tool or no test at all today: M2 (no `parts/PARTS.json`, no parts check), M7 (no fit test), M9 (no ground mark test), M10 (no count of sound events), M11 (no save), M13 (no `packs` command, no packs code), and the Phase 2 gate itself (`npm run gate -- --phase 2` exits 1: "Only Phase 0 and Phase 1 are built here").

## 1. The gate, line by line

Every command below was run on main `a57249e2`. Several ran at once on this machine, so the seconds are high; the exit codes and the printed counts are what counts.

| M | Command the kit names (`kit/07-QUALITY-BAR.md` l.33 to l.47) | Tool today | What it prints on main today | Missing for green at the Phase 2 gate |
|---|---|---|---|---|
| M1 | `npm run build`, `npm test` | both exist | MEASURED: build exit 0, `dist/` 698 files, 13,669,782 bytes. `npm test`: 160 test files, 2,141 tests; 156 files passed in the whole run (2,109 passed, 32 skipped), and the 4 files of `tests/bots/` that failed for my clone's missing file passed when run again with the file present (`npx vitest run tests/bots`, exit 0). 331 s for the whole run under load | Nothing today. It must stay green as about 15 packages land; the 32 skipped tests should be named in the gate's log (which, and why) |
| M2 | the parts check of `npm run gate`, on `parts/PARTS.json` | no tool | MEASURED: `parts/` does not exist; `tools/gate.mjs` holds `PHASES = ['0','1']` and no parts check. `PARTS.json` is named in three files only (`src/scenes/level/standins.ts`, `STAND-INS.md`, `src/contracts/level-scene.ts`) | The register (one line a part: id, kind, unit, state, file hash; `kit/05-ARCHITECTURE.md` l.106), made by a command from `src/data/` and `research/round7/compose/STAND-INS.md` (l.108), every line `stand-in`; the parts check in the gate printing "the register's count beside the data's count, equal" |
| M3 | `npm run data` | exists | MEASURED: exit 0 (56 s). Settings read 1,103 (765 from tables, 338 from sentences); differ 0; `pipeline/OVERRIDES.tsv` rows 2 (`camera_shake_light_hit_min_L`, `camera_shake_light_hit_max_L`, both to 0); parsed 1,079, not parsed 24; pipeline tests fail 0 | Nothing today. The 24 not parsed should be listed by name at the gate. Any kind Phase 2 needs that the data does not hold yet (section 2: statuses, pickups, mutations, lessons, upgrades and store rows as tables of their own) is a job of the data agent |
| M4 | `npm run replay`, `npm run determinism` | both exist | MEASURED: replay exit 1, "0 of 3 replays": each REFUSED (ReplayDataSetError), made on data set `a357511949200c4d...`, here `c6ca5081b4373961...`. Determinism exit 1: 4 of 4 windows equal byte for byte, 0 of 3 committed replays for the same refusal. Cause MEASURED: replays recorded at `f0d2c00` (10:05 PM MT), `src/data/MANIFEST.json` last moved by `a9fbe46` (11:07 PM MT) | The riders record again (`node bots/run.mjs --record replays`) after t21 lands, once; then a rule: whoever moves `src/data/MANIFEST.json` says so in the mail, and the riders record again before the next gate. The speeds of `game-plan/STORES.md` section 4 (30, 60, 120): `tools/replay.mjs` has `--fps N` (l.4); whether the npm script plays all three by default is UNKNOWN (no replay ran) |
| M5 | `npm run bots` | exists | MEASURED: the committed table `bots/out/LA1.1.md` reads "20 seeds a rider (seeds 0 to 19), data a357511949200c4d..., build 2d2bcf087, cap row computer": stale against today's data. `npm run bots -- --check`: still running at the first cut (queued behind the tests) | At Phase 2 the measure is the Phase 1 one (one level; every level is Phase 5: `kit/07` l.37). Missing: the table ridden again on today's data and committed, its replays passing M4. Beyond the letter of M5, see "the blockout plays" below: 78 of 80 levels throw |
| M6 | `npm run bots`, `npm run budget` | both exist | MEASURED: budget exit 0 (236 s): the test scene at the cap in the four windows: wide 450/450 (mean 381 ms a picture, software drawing), ipad 300/300, phoneUpright 220/220, phoneSideways 220/220. The riders ride the `computer` row only (`bots/command.ts` l.21, `CAP_ROW = 'computer'`) | The Phase 2 measure is "the highest count seen in each window beside its cap" in the densest scene, ordinary and event caps (`cap_event_*`). Missing: the riders riding the phone and iPad rows, an event level in the ride (the Carrion Crow-Swarm card "Crow Sweep" throws today), and the highest count printed for each row |
| M7 | `npm test` (fit of every string in the four windows at every `text_size_pct`); `python3 -m dk.tests.check_text_real` in `research/round7/compose/` | no test | MEASURED: no test of fit in `tests/` (0 files name it); `tests/ui/words.test.ts` proves the reading of a key's words, not fit. The plan's own check: UNKNOWN here (I may not check out `research/round7/` whole); STATED by `research/round7/compose/list/check_text_real_output.txt`: "Screens covered: 26 run screens, 18 menu pictures, 15 menu copy rows; ERRORS: none" | A test that draws every one of the 799 strings in its room in the four windows at each value of `text_size_pct`, and prints: keys drawn, keys not in the text file (none), keys that do not fit (none). A test that no word is typed in code. Needs all 47 screens composed (16 + 4 are today) |
| M8 | `npm test` | part | MEASURED: `tests/ui/window-rule.test.ts` proves the window rule (the design box inside the safe box for a table of touch windows; hit rectangles; the cap of the touch families); `tests/app/inputs.test.ts` the inputs. No test walks every screen's touch things | A test over every screen in the three touch shapes with the insets forced, printing the count of touch things tested in each shape and the count that miss (none). The plan's script is `research/round7/compose/proof/touch_p2c141.py` |
| M9 | `npm test` | no test | MEASURED: no test names a ground mark (0 files). Of 128 enemy attack cards the enemies module reads 45 without a throw (section 2.3) | A test that reads each attack card of the data, plays it headless, and counts cards with a mark and without, each equal to the plan's count. Needs every card playable (D and J) |
| M10 | `npm run bots` (prints the count of every sound event) | part | MEASURED: the table prints 41 rule events (enemySpawned, enemyHit, ...), "the sound cues are mapped from these outside the rules". `src/sound/cues.ts` (60 lines) pairs 25 cue ids of the 1,356 the data holds, and only counts | The map from rule and screen events to all 1,356 cues (must 740, should 540, could 76) and 24 music lines; the count of each printed by the riders; each cue fired at least once or named as not reached; none fired that the list does not name |
| M11 | `npm test` | no test | MEASURED: `src/app/store.ts` says "Phase 1 saves nothing" (memory only). The rules can already write a run as text and resume it: the test "a save at a checkpoint, written as text, read back and resumed by resumeSim, ends equal" passes | The save doorway (one, waiting for an answer: STORES section 4), the account save and the run save with `account_schema_version` and `run_schema_version`, the export code (`export_code_format`), the version marker (H8, H9), the reload test (page ended and opened), the fixtures of `game-plan/model/check_settings.py` as tests |
| M12 | `npm test`, `npm run hostcheck` | part | MEASURED: hostcheck exit 0 PASS: 0 outside addresses in 721 paths; largest file 1.51 MiB; it says the data holds no size number for the two size lines of STORES. Section 4 of `game-plan/STORES.md` (l.164 to l.189) holds 17 lines; today a proof exists for line 1 (no outside server) and part of line 2 (size tracked) | One test or proof a line, 17 lines, printed "one line for each line of the list, with its proof's path". The line on captures at the stores' sizes is Phase 6. Lines with no code today: the save doorway, the phone doorway, `packs` off, lost graphics context survived, sprite sheet ledger, the sound gate, hidden page pauses and saves, the rights ledger, the 1024 px icon, the touch wordings, `extra_try_used` |
| M13 | `npm test`, `npm run packs` | no tool | MEASURED: `npm run packs` exits 1, "Missing script: packs". No `PurchaseService`, no packs code in `src/`. `config/showcase.json` holds `build.packs: false`. Of the 29 tests `game-plan/PACKS.md` section 12 names (l.320 to l.359), 0 exist | The pack pages, the `PurchaseService` with its `none` adapter, the build setting read by the build, `npm run packs` (the proof build), the 29 tests by name on the showcase build and the proof build, first `packs_off_build_holds_no_purchase_code` |
| M14 | `npm test` (Phase 4) | not due | MEASURED: `pipeline/KNOWN-ITEMS.tsv` does not exist; `research/round7/compose/KNOWN.tsv` holds 139 lines | Not in this gate. What Phase 2 touches: it builds the 27 screens where the known items live. My pick: the tools agent lays the ledger now, one line a row, every line `logged: open`, so that Phase 4 only cures (section 5) |
| M15 | `npm run gate` | exists for phases 0 and 1 | MEASURED: `npm run gate -- --phase 2` exits 1: "gate: FAIL. Only Phase 0 and Phase 1 are built here". Phase 1 gate: STATED passed on `57d980ca` (`kit/PROGRESS.md`, Status). `npm run gate -- --phase 0` on main today: queued at the first cut | Phase 2 in `tools/gate.mjs`: M1 to M13 and M15, the parts check, the blockout proof, the judged list present |

Helper commands the kit names that `package.json` does not hold (MEASURED: the names after `npm run` in `kit/*.md` against the scripts): `packs`, `probe`, `compare`, `measure`, `audiomap`, `cut`, `mix`. `kit/08` l.96 says of Phase 2: "remaining helper commands built".

### The three other conditions

- The blockout plays. STATED (`kit/PROGRESS.md`, Status): no live address; the question to Brandon is logged (rule 22); a working copy for his play is up since 11:26 PM MT from main `28a1ea6c`. So the second arm of the condition (the build machine's own server) is open today. MEASURED: `npm run modes` exits 0, the four modes start (live, autopilot, capture, probe) and the two wrong ones fault with the plan's box. What "plays" must mean at this gate is the whole product: MEASURED 1 of 80 levels clears, 20 of 47 screens are composed, nothing is saved. Proof I would ask: the riders' probe over all 80 levels with no throw, and a capture walk through every screen in the four windows.
- Every part registered. MEASURED: `parts/PARTS.json` does not exist; nothing registers. What must register (STATED, `kit/05` l.106, l.108, l.242): every id of `src/data/` that is drawn, and every line of `research/round7/compose/STAND-INS.md`. Section 2 gives the counts by kind.
- The judged list written. STATED: it is "the list in `kit/PROGRESS.md`" (`kit/07` l.73; `kit/08` l.119 and l.120; `kit/10` l.50). MEASURED: `kit/PROGRESS.md` l.219, `## Judged list`, reads "none". Who writes it: the lead (it is in PROGRESS, which the lead alone edits). It is one of the two things Brandon receives at this gate (l.119).

## 2. The inventory

Data: `src/data/MANIFEST.json`, plan commit `540d55cd`, data set `c6ca5081b4373961...`. Counts are MEASURED by reading the JSON, not typed from memory. "Plays today" is MEASURED by reading the code's tables and switches and by rides.

A gap of the kit, MEASURED: `kit/08` l.108 sends the reader to `PLAN.md`, `## Counts` for the count of things. That table (l.56 on) still says 60 levels and 6 landscapes. The data and `game-plan/README.md` l.36 say 8 lands of 10 levels, 80. The data is the count (section 5).

### 2.1 Levels: 80 in the data, 1 clears

MEASURED by a probe (`/tmp/m/probe.mjs`, read only: the real modules of `src/sim/`, the riders' own start for the all-upgrades rider, seed 0, one ride a level):

| End | Levels | Which |
|---|---|---|
| Clear | 1 | LA1.1 |
| Death, before the first fight | 1 | LA7.9 |
| Throws: "is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker" (`src/sim/boss/index.ts` l.1061) | 49 | 1.4 1.5 1.7 1.8 1.9 1.10 2.1 2.7 2.8 2.9 2.10 3.1 3.4 3.7 3.8 3.9 3.10 4.1 4.5 4.7 4.8 4.9 4.10 5.1 5.4 5.5 5.7 5.8 5.9 5.10 6.1 6.4 6.5 6.7 6.8 6.9 6.10 7.1 7.4 7.7 7.8 7.10 8.1 8.4 8.5 8.7 8.8 8.9 8.10 |
| Throws: a Skirmisher card not read ("Single Bolt, Skirmisher" holds no L measure 0 in its field When) | 8 | level 2 of every land |
| Throws: a Sapper card not read ("Lit Fuse") | 8 | level 3 of every land |
| Throws: a Summoner card not read ("Raise") | 5 | 2.4 4.4 6.6 7.5 8.6 |
| Throws: a Plunderer card not read ("Back Kick") | 4 | 1.6 2.6 3.6 7.6 |
| Throws: a Burrower card not read ("Erupt") | 4 | 2.5 3.5 4.6 5.6 |

A throw hides what lies behind it: a level that throws at its first fight has not shown whether its enemies read.

The riders' own command cannot ride most levels either, for another reason (MEASURED): `node bots/run.mjs --level LA1.2 --seeds 1 --rider none` exits 1 with "balance_model_output.txt: the cells table has no row for land 1, level 2, rider none". The model's cells are 6 levels (1.1, 1.5, 1.10, 4.5, 8.1, 8.10; `game-plan/BALANCE.md` l.524 on). LA1.10 and LA8.10 exit 1 at a band the reader does not know ("reported, no target: LR87 withdraws the second half of LR47"), LA2.1 at "may be near 0 (the gap to grow into)". So the riders need a way to ride a level that has no cell (a ride for the end and the counts, with no target rows), and two more band forms.

### 2.2 Fights, bosses and lords

| Kind | The data holds | The rules play today | Gap |
|---|---|---|---|
| Fights on the levels | 224 (216 with a card). By who: Breaker 40, Marksman 32, Bombardier 32, Skylord 32, Warlord 32, Runner 24, Giant of Swarmer 8, Giant of Pack Flanker 8, Giant of Heavy 4, Giant of Charger 3, Giant of Charger and Heavy 1, lord 8 | `kindOf` (`src/sim/boss/kit.ts` l.257) holds two kinds: a giant of the Swarmer and a Breaker: 48 fights of 224 at most. Proved by a ride on land 1 only (LA1.1) | 176 fights at least: every Marksman, Bombardier, Skylord, Warlord, Runner; 16 giants of other roles; 8 lord fights |
| Boss bodies | 48 (6 roles a land) | Breaker of land 1 (the Siege-Breaker Ogre) proved; Breakers of lands 2 to 8 read by the same loop, unproved (LA7.9 died before its Breaker) | 5 roles of 6 in every land: 40 bodies; 7 Breakers to prove |
| Boss cards | 72 (9 a land); kit cards 28 (B1 to B4, M1 to M4, Bo1 to Bo4, S1 to S4, W1 to W4, R1 to R4, G1 to G4) | Kit cards G1 and B1 to B3 (attacks: hook, warcry, charge, smash, quake) | B4, M1 to M4, Bo1 to Bo4, S1 to S4, W1 to W4, R1 to R4, G2 to G4: 23 kit cards; the signature of each of the 48 bosses |
| Lords | 8 (Castellan Vane, The Horned Warden, The Drowned Baron, Pharaoh of Dust, The Winter Sovereign, The Ashen Monarch, The Gloaming Queen, The Dawn Archon); 55 attack cards (the sections of `ENEMIES-lords.md` with a Strike or a Tell: V1 to V6, W1 to W6, B1 to B6, D1 to D7, F1 to F7, A1 to A7, G1 to G8, R1 to R8), of 67 sections in that file's part of the data | None. No lord code in `src/sim/boss/` | All 8 lords, every card |

### 2.3 Bodies and attack cards

| Kind | The data holds | The rules play today | Gap |
|---|---|---|---|
| Roster bodies | 96 (12 a land); Bestiary 22 a land, 176 | Read generically: `bodyDef` (`src/sim/enemies/bodies.ts` l.225) reads any land's body by its id; proof is the ride of LA1.1 (land 1's Swarmer, Pack Flanker and Heavy Shieldbearer bodies) | No code for a body as such; the gap is in the behaviours and the cards below |
| Behaviours | 12: Burrower, Flier, Heavy Shieldbearer, Pack Flanker, Plunderer, Sapper, Skirmisher, Splitter, Summoner, Swarmer, Telegraphed Charger, War Banner | Motion: Pack Flanker has its own (`src/sim/enemies/index.ts` l.194); every other body pursues the rider. Level LA1.1 holds three: Heavy Shieldbearer, Pack Flanker, Swarmer (`src/data/first-run.json`, `levelEnemies.cardsOfBehaviour`). The Plunderer is named only in `src/sim/director/plan-of-level.ts` | 9 behaviours have no code of their own: Skirmisher (keeps range, shoots), Sapper (fuse, blast, chain), Telegraphed Charger (the Ram lane reads; the charge motion does not exist), Flier (over solids), Burrower (under, erupts), Splitter (splits on death), Summoner (raises), War Banner (aura), Plunderer (flees with gold) |
| Enemy attack cards | 166 sections in `src/data/enemy-cards.json` (behaviours file 47, elites 52, lords 67); 128 of them hold a Strike or a Tell and are cards: behaviours 41, elites 32, lords 55 | `cardDef` (`bodies.ts` l.108) knows three forms: `cone`, `lane`, `rally`. MEASURED by calling it on every card: 45 read (cone 10, lane 12, rally 23), 83 throw. By file: behaviours 17 read and 24 throw; elites 28 read and 4 throw; lords 0 read and 55 throw (the lords are for the boss module, not this reader) | See the two lists below |

MEASURED, the 28 cards that throw outside the lords' file. Of the behaviours file (24): Giant Hook, Giant Cut-in, Giant Shield Shove, Giant Ram (the four inherited giant moves); Crow Sweep (the event); Single Bolt; Acid Glob and Puddle; Lit Fuse, Deep Fuse, Dead Fuse; Split, Backlog Brood; Raise, Rank Raise, Fairy-ring Rank Raise; Erupt; Back Kick; and the seven land twists Briar Snags, Lingering Bile, Sand Ridges, Shatter Shards, Cinder Fall, Fae Glamour, Geometric Formation. Of the named elites (4): Kennel Call, Briar Ring Call, Drift Summon, Cinder Muster.

MEASURED, and worse than a throw: a card the reader takes without a throw may be read as the wrong form. Its rule is "a Strike with an angle is a cone; one with two times ... and no angle is the Rally; any other is a lane" (`bodies.ts` l.121 to l.124), and the Rally deals no damage (l.56). 23 cards read as a Rally. Three are Rallies by name: Rally, Marching Rally, Shield-Wall Rally. The other 20: Dive and Echo Dive (Flier), Fan Shot (elite Skirmisher), Turnback Ram (elite Charger), Fairy-ring Raise, Triple Briar Lunge, Pack Snarl, Crossed Hex-Wands, Acid Stampede, Drowned Toll, Mire Grasp, Obsidian Lance-Charge, Horn-Toss Fissure, Solar Standard, Sunburst Split-Orb, Crystal Hail Fan, Tri-Orb Barrage, Fairy Ring Snare, Armillary Ring-Volley, Harmonic Cadence. By their names most are strikes (a dive, a fan of shots, a lunge, a volley); which of them is an aura like the Rally is UNKNOWN (I did not read the 20 cards). No ride proves any of them. What a ride proves today is the cards of LA1.1's bodies (its behaviours: Heavy Shieldbearer, Pack Flanker, Swarmer). So the 16 named elites and the 9 other behaviours need a form each from D, and a test a card, not a guess from the count of times.

### 2.4 Weapons, forms, fusions, relics, statuses, mutations, pickups, mounts

| Kind | The data holds | The rules play today | Gap |
|---|---|---|---|
| Weapons | 18 | 10 in `src/sim/weapons/registry.ts`: greatsword, knight_lance, spiked_flail, longbow, fireball, frost_horn, iron_bulwark, thunder_bell, censer, blight_curse. `weaponOf` throws on any other | 8: cinder_hatchets, iron_snares, plague_mire, pyre_nova, rime_glaive, rune_stones, saints_ray, storm_falcons |
| Evolved forms | 18 (one a weapon) | 10 (with their weapons); `recipes.ts` reads the evolved ids and parents from the data generically | The 8 forms of the 8 weapons above |
| Fusions | 6 | 2: unbroken_charge, comet_flail | 4: cathedral_of_dawn, frostfire_maelstrom, stormward_snares, the_wild_hunt |
| Relics | 12 | All 12 ids appear in `src/sim/` | UNKNOWN whether each one's effect is whole: I did not read each; a test a relic is the proof to ask of E |
| Rank cards | 72 | Read generically by the cards module (the hands of LA1.1 pick them: 384 hands picked by 20 seeds, `bots/out/LA1.1.md`) | None seen; the cards of the 8 missing weapons cannot be played until the weapons exist |
| Statuses | 6 (`game-plan/BALANCE-build.md` l.85 to l.90: Bleed, Burn, Chill and Freeze, Shock, Smite, Rot). Not a table of `src/data/` of their own | bleed, burn, chill, freeze, shock, rot have weapon code and tests; smite appears in `src/sim/weapons/` | The statuses boss and enemy attacks lay on the rider (if the cards name any): UNKNOWN, not read |
| Mutations | 6 lines of 3 stages (`PLAN.md` l.84) | `src/sim/weapons/mutation.ts`: six lines, three stages, with stand-ins of the rules it names itself (the rear hoof point, Shock and Rot marks not charged to ledgers, the crowd control cap by request, terrain clips nothing, the Halo order) | The five named stand-ins of the rules to end; 18 stage looks are parts |
| Pickups | Not a table of their own in `src/data/` | In code: gem, coin, food, breakable or prop, purse, chest gold | UNKNOWN which pickups the plan names beyond these (magnet, bomb and the like): to be read by B from `GAME-PLAN-systems.md`; the data agent should give the list as a table |
| Mounts | 9 (the Stable group of the catalogue: the horse and one a lord) | The run starts with "the first mount of the stable" (`src/sim/contract/fixture.ts` l.34); the rules read `state.build.derived.mountSpeed` | UNKNOWN whether mounts differ in the rules or only in looks; no code gives a mount when a lord falls (no lord) |

### 2.5 Screens

| Kind | The data holds | Built today | Gap, by name |
|---|---|---|---|
| Run screens | 21 (116 moments), `src/data/ui/screens_run.json` | 16 composed in `src/ui/layouts/` | found_banner, land_rules, fusion, revive_prompt, post_revive |
| Menu screens | 26 (155 moments), `src/data/ui/screens_menus.json` | 4 composed: title, main_menu, land_view, loadout | 22: resume_panel, abandon_confirm, settings, remap_keys, import_save, delete_save, save_notices, world_map, outfitter, store, buy_confirm, refund_confirm, upgrades, stable, codex_armoury, codex_bestiary, codex_achievements, mount_won, campaign_ending, credits, kit_swatch, app_icon |
| Binders (a screen fed by the game) | 47 needed at most | 11 in `src/ui/binders/`: hud, boss_warning, boss_bar, level_up, chest, evolve_fuse_choice, evolution, pause, land_view, loadout, results | The 5 run screens above, the 22 menus, and the composed run screens that have no binder yet (16 less the run binders above) |
| Words | 799 strings in `src/data/text.json` | Read by key (`src/ui/words.ts`, tested) | The fit test (M7) |

### 2.6 Saves, settings, lessons, the Codex, the Store, Upgrades

| Kind | The data holds | Built today | Gap |
|---|---|---|---|
| Saves | `export_code_format` is in `src/data/settings.json`; `account_schema_version` is in the plan tables (`GAME-PLAN-settings.json`) | Nothing saved (`src/app/store.ts`: "Phase 1 saves nothing"). The rules resume a run from text (test passes) | The whole of M11; screens resume_panel, import_save, delete_save, save_notices |
| Settings | The settings screen and remap_keys in the menus list; `text_size_pct` in the data | No layout, no builder | settings, remap_keys; every setting of `GAME-PLAN-settings.md` section 1 wired to the app |
| Lessons | Four teaching captions are composed (teach_ride, teach_first_hand, teach_first_chest_summary, teach_first_boss) | Layouts only | The lesson rules (when each shows, once, saved as seen): needs the save |
| The Codex | Bestiary 176, the Armoury (weapons 18 and their forms), Achievements 9 | No layout, no builder | codex_armoury, codex_bestiary, codex_achievements; what is "met" needs the save |
| The Store | Armour 19, Banners 13, Card Frames 7, Dyes 24, Horse Cloth 6, Weapons 12 (81 rows) | No layout, no builder; gold is banked in memory only | store, buy_confirm, refund_confirm, outfitter; the purchase and refund rules; the save |
| Upgrades | UNKNOWN count: not a group of the catalogue; the riders read the expected and the all-upgrades starts from the plan (`bots/riders.ts`) | The rules take a start with upgrades (the riders' three starts ride LA1.1) | The upgrades screen, the buying rule, the save; the data agent to give the upgrade rows as a table |
| Stable | 9 | No layout | stable, mount_won |

### 2.7 The store seams, the packs, the sound events

| Kind | The plan holds | Built today | Gap |
|---|---|---|---|
| Store seams | 17 lines (`game-plan/STORES.md` l.164 to l.189) | Line 1 proved by `npm run hostcheck`; line 2 in part; line 6 (30, 60, 120 pictures a second) has the tool (`tools/replay.mjs --fps`) and no green replay today; line 10 in part (the window rule tests) | 13 lines with no code (listed under M12) |
| Pack pages | `game-plan/PACKS.md` sections 2 and 12: 29 tests named | `build.packs: false` in `config/showcase.json`; nothing else | The pages, `PurchaseService` and its `none` adapter, `npm run packs`, 29 tests |
| Sound events | 1,356 cues (must 740, should 540, could 76; by group M 22, W 79, X 24, E 105, L 81, B 696, D 170, P 14, U 35, R 32, A 65, S 33) and 24 music lines, `src/data/sound.json` | 25 cue ids paired in `src/sound/cues.ts`, counted | 1,331 cues and the music lines; the B group alone (bosses) is 696 and waits on J |

## 3. The split, 4. The order, 5. Risks

In the whole cut, due 12:48 AM MT.
