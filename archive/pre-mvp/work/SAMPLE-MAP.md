# The look sample map (unit `sample`, Phase 3)

By the look-sample mapper for the Builder. Measured on main `5e0d6de6`, Dec 3, 2026, 12:05 to 12:40 AM MT.
Every claim carries one label: MEASURED (I ran it or read the file on that commit), STATED (a kit, plan or data file says it; the file and line follow), UNKNOWN (nobody has measured it; who does is named).
The measures of sections 1 and 2 are repeated by `node work/check_sample_map.mjs` (needs `npm ci`; plays the three committed replays headless in about 20 s; writes nothing). `sh work/check_sample_map_paths.sh` looks up every path the map cites on HEAD (90 paths; the ones the map says are missing are listed as such).

## 0. The short of it

- MEASURED: nothing of the art path exists on main. `parts/`, `src/world/`, `assets-src/`, `public/`, root `ASSETS.md`, `kit/REQUESTS.md`, `kit/FAULTS.md`, `references/working/`, `references/items/` hold 0 tracked files. `pipeline/` holds the plan-to-data scripts only. The npm scripts `crops`, `compare`, `sheet`, `seq`, `measure`, `pack`, `probe`, `packs` that kit/05 names are not in `package.json`.
- MEASURED: the level scene has no way to draw a picture. `src/scenes/level/table.ts` lays named code shapes through `PartSink.add(shape, …)`; `view.ts` draws pooled `Graphics`; no `Sprite` or `Texture` stands in `src/scenes/level/`, `src/ui/` or `src/app/`, and no file loader (`Assets.`) stands anywhere in `src/`. The one place that draws sprites is the Phase 0 test scene, `src/scenes/test/view.ts` l.3 to 32 (`Sprite`, `TilingSprite`, textures made from canvases): a working pattern the seam's owner can lift. The seam "a painted sprite swaps in at … the kind's row" is a comment (table.ts l.3), not code. It must be made, and `src/scenes/` is the build team's (quality-bar rule 47, l.172).
- MEASURED: LA1.1 shows five bodies in six looks (section 1.3), not three: the two regulars, their elite versions, the named elite, the giant, the last boss.
- So the first two hours are a seam, a loader, a packer and one floor and one body through them (section 3.2), before any breadth.

## 1. What the unit `sample` holds

STATED, `config/showcase.json` `units.sample` and kit/08-BUILD-ORDER.md l.125: "Borderland Keep, level 1, finished: the knight and the horse, the floor, the bodies of that level, the starting weapons and their effects, the marks, the HUD and the screens a first run meets". Its four fixed views (`units.sample.views`) all read `seed: null, level: null, second: null` (MEASURED): the Builder sets them and commits the replay before the first judged round (kit/02-SUBJECT.md, The units).

Approved pictures all lie flat in `references/approved/`, named `Dusk Knight - Approved - <key> - <words> - <size>.png` (MEASURED by `git ls-tree`, 184 files). Below a picture is given by its key and words; the path is that folder plus that name.

Sizes common to every painted part. STATED, kit/06-ASSETS.md l.354: textures "UNKNOWN: the plan names no packed format and no fallback; the Builder measures in Phase 0, picks, and logs why; colour sRGB as painted, no data maps; one set, for the web". l.355: every committed file under 50 MB (`repo.maxFileMb`). MEASURED: the wide window sees 24 by 13.5 L (the `view` of every committed replay's start), so 80 px a L at 1920x1080; a regular body of radius 0.2 L is 32 px across there. MEASURED (kit/PROGRESS.md, Workspace): MAX_TEXTURE_SIZE 8192 in the sandbox. UNKNOWN: px a L at the other three windows (game-plan/BALANCE-feel.md, section 1; the pack owner measures), and so the source size of a body; my pick in section 5.

The seam, common to every field part (1.1 to 1.8). MEASURED: `src/scenes/level/table.ts` l.647 to 663 holds one row a kind (`ground, prop, arena, warning, hazard, gem, coin, pickup, chest, enemy, rider, shot, trace, spark, burst, ring, number`), each `{ standIns, parts(it, sink) }`. A `DrawItem` (kinds.ts l.41 to 67) already carries what a painted part needs: `kind, id, x, y, x2, y2, size, size2, angle, arc, facing, look, form, t, value, flags`; `look` is the body's data look and `form` its form (model.ts l.599, l.616). What is missing is the other half: a sink that takes a picture. The contract `src/contracts/level-scene.ts` (the lead's) offers `setDiagnostic('none'|'standins')` only; kit/05 names nine diagnostic views.

### 1.1 The knight and the horse
- Pictures: `KN1-1 - Knight on the horse game view left figure of three on sheet KN1 - 1672x941.png`; `MO1-1 - Destrier top left of six on sheet MO1 - 1672x941.png` (MEASURED present; kit/02 marks the MO1-1 reading "to confirm").
- Method (STATED, kit/03-METHOD.md l.93): layers: body and legs as gallop keys; mane and tail; the rider's upper body, lance and cape. Code flips (`facing_flip_s`) and recoils (`rider_hit_recoil_L`). Fallback: whole painted gallop keys with the lance on one layer; then the chain of l.63 (a whole painted piece cut from the approved picture; then the simplest honest shape).
- Today: stand-in `level.rider` (STAND-INS.md), row `rider` of table.ts. MEASURED: the replays' loadout is `starter greatsword, mount mount_destrier`.
- Seam: row `rider`; must be made (section 3.1).

### 1.2 The floor and its props
- Pictures: `LA1 - Land 1 Borderland Keep`; `SC1 - Finished game view Borderland Keep` (settled difference round3-effects); `FX7-1 - Crowded test view Borderland Keep`. Props and the flat floor have NO approved picture (MEASURED: no `PR*` key in `references/approved/`). Working pictures only: `references/drafts/round-3/clean/Rouge lite Game - Round 3 PR1 … PR6 - Clean - 1672x941.png`; flat floors `references/drafts/round-6/extra/ground/D1-floors/` (generator-originals 17 files, take-1); cut-outs `references/drafts/round-6/extra/cutouts/transparent_png/` (82 files).
- Method (STATED, kit/03 l.79): one painted flat calm floor a land by image generation with the land painting and the flat floor passed in, mirrored and repeated, never stretched (LR330). The run floors are not drawn yet (LR323): draw one first as a reference and show Brandon. Props painted once as cut-outs (LR282). Fallback: one wide mirrored floor; then a coded calm field with painted props.
- Today: `level.ground` (a coded tile field, `GROUND_TILE_L` of standin-style.ts) and `level.prop` (crate, food barrel). MEASURED in the replays: props `standard` 53, `food` 7 over three runs; solids drawn flat under marks and bodies (model.ts l.547; Decision 113).
- Seam: rows `ground`, `prop`; must be made.

### 1.3 Every body of LA1.1 (MEASURED)
From `src/data/first-run.json` (`levelEnemies`, `levelBosses`), `src/data/levels.json` (`lands[0]`) and the three committed replays played headless (10,661 bodies spawned over the three runs):

| Body (data id) | Role | Form in the level | Radius L | Approved picture | Spawned |
|---|---|---|---|---|---|
| `enemy_la1_boar_raider` Boar Raider | Swarmer | regular; event (stampede, ring, ambush); helper of a boss | 0.2 | `EN1 - Borderland Keep regular enemies 1 to 5`, tile EN1-1 take 2 | 6,167 + 330 + 24 |
| the same | Swarmer | elite version | 0.43 | `EN11 - Elite-version rule on four regulars` or `EN27 - … the other four` (which holds the boar: UNKNOWN, open the two; the rim is a gold line with a dark line outside, game-plan/ENEMIES-elites.md l.20) | 5 |
| `enemy_la1_gargoyle_hound` Gargoyle Hound | Pack Flanker | regular; event | 0.24 | `EN1`, tile EN1-2 take 2 | 3,951 + 167 |
| the same | Pack Flanker | elite version | 0.43 | EN11 or EN27 (UNKNOWN, as above) | 4 |
| `enemy_la1_ironclad_captain` Ironclad Captain | Heavy Shieldbearer + Aura | named elite, 1.8x | 0.43 | `EN3 - Borderland Keep elites and giants`, tile EN3-1 | 4 |
| `enemy_la1_giant_boar_raider` Giant Boar Raider | Swarmer | giant, first boss at 5:00 | 0.6 | `EN3` (STATED drawn there, game-plan/ENEMIES-bosses.md l.699; which tile: UNKNOWN, open it) | 2 |
| `enemy_la1_siege_breaker_ogre` Siege-Breaker Ogre | Breaker | last boss at 10:00 | 0.6 | `EN4 - Borderland Keep bosses A`, tile EN4-1 | 2 |

- Elite slots at 1:30, 3:00, 6:15, 7:30, 8:45 (STATED, levelBosses.order); MEASURED: 11 `eliteArrived` over three runs, as elite boars, elite hounds and the Captain.
- A replay is one rider's run: a body no replay met is not thereby absent. The data names no other body for level 1 (the roster's other nine are first met at levels 2 to 6).
- Method (STATED, kit/03 l.86): `game-plan/ENEMIES-animation.md` whole: painted key poses, pose to pose (LR39); layers of its section 3 (LR168); code drives the shadow, squash, tilt, the elite rim (LR70), the veteran ring (LR202), the outline pair and the contact shadow (LR323, LR113, LR114). Keys by image generation with the sheet passed in, cut and packed a land by `pipeline/`. Fallback: whole painted keys with squash and tilt by code.
- Today: `level.enemy` (five silhouettes: biped, beast, shield, hulk, plain; kinds.ts l.77 to 101), `level.enemy.form`, `level.enemy.health`, `level.enemy.flash`, `level.elite.going`.
- Seam: row `enemy`, keyed by `it.look` and `it.form`; must be made. The elite rim and the health bar stay code.

### 1.4 The starting weapons and their effects
- STATED, game-plan/GAME-PLAN-systems.md l.140 to 162: four starters (Greatsword free; Knight's Lance, Spiked Flail, Longbow bought) and six "Open from run 1" (Fireball, Frost Horn, Iron Bulwark, Thunder Bell, Censer, Blight Curse). MEASURED: `src/sim/cards/pool.ts` l.52 to 54 opens exactly those; the committed riders all start with `greatsword`.
- MEASURED in the replays (a first run's Level up hands): offered `greatsword, knight_lance, spiked_flail, longbow, fireball, frost_horn, iron_bulwark, thunder_bell, censer, blight_curse` and 12 relics; carried up to rank 5 and evolved: Crimson Oath, Sunderlance, Bow of the Long Winter, Thurible of Judgement. So level 1 can show ten weapons and four evolved forms. "The starting weapons" read narrowly is the four starters; my pick in section 5.
- Pictures: `FX4-1` Steel attack, `FX4-4` Fire, `FX4-6` Frost, `FX5-1` Storm, `FX5-3` Holy, `FX5-5` Blight; deaths `FX4-2_m1..3` (Steel, blood off), `FX4-3_m1..3` (Steel, blood on), `FX4-5_m1..3` Fire, `FX4-7_m1..3` Frost, `FX5-2_m1..3` Storm, `FX5-4_m1..3` Holy, `FX5-6_m1..3` Blight; `FX7-1`. Weapon icons (WE sheets) are not in `references/approved/` (MEASURED: no `WE*` key).
- Method (STATED, kit/03 l.107): painted pieces sized to the hit shape of `src/data`; settings `blood_effects`, `vfx_brightness_pct`. Fallback: one painted key moved, scaled and faded by code.
- Today: `level.weapon.trace` (a fading line from the rider to the hit), `level.weapon.spark`, `level.guard.spark`, `level.burst`, `level.shot`. STATED, STAND-INS.md l.25: the trace "stands for every weapon's swing, shot and area, which the frozen contract gives the scene no way to see".
- Seam: MISSING AT THE CONTRACT. MEASURED: the scene builds traces from `enemyHit` events only (model.ts l.302). A painted swing needs the cast (weapon, form, rank, shape, start tick) in the state or the events. That is a change of `src/sim/contract/` and `src/contracts/level-scene.ts`, the lead's and the build team's: REQUESTS line R3.

### 1.5 The marks on the ground and the warnings
- Pictures: `FX6-1` to `FX6-9`, each `_m1` to `_m3` (bolt, charge line A and B, stampede lane A and B, airdrop ring A and B, boss shockwave A and B). Settled differences danger-marks-filled and which-attacks-get-a-mark apply (kit/06).
- MEASURED in the replays, hazards by attack and shape: Hook (sector), Raking Pair (sector), Cut-in (capsule), Crossing Pair (capsule), Heavy Cleave (sector), Stampede lane (capsule), Ring (ring), Landing ring (circle); the giant's Giant Hook (sector); the Ogre's Breaker Charge (capsule), Overhead Smash (circle), Quake Stomp (sector), Warcry Rally (ring). Four shapes: sector, capsule, circle, ring. Events: stampede, ring, ambush.
- Method (STATED, kit/03 l.114): all by code: the card's shape grown by `mark_paint_outset_L`, painted per LR160 (`MarkFill`, `danger_mark_palette`), LR464 overlap, LR467 which attacks, LR474 shots; `research/round6/tools/mark_paint.py` is the reference. Fallback: a plain fill and two edge lines.
- Today: `level.hazard`, `level.warning`, `level.arena`, `level.ring`.
- Seam: rows `hazard`, `warning`, `arena`, `ring`; code to code, so this part needs no picture path, only an owner in `src/world/marks/` and the same sink. Marks draw after the light (kit/03 l.149).

### 1.6 The hit effects and the camera
- Method (STATED, kit/03 l.121): all code from `src/data` (BALANCE-feel sections 3, 4, 7, 8). Fallback: no shake.
- Today (MEASURED): the shake is in the scene (`model.ts` l.66, `view.ts` l.187 to 195, "the drawing's own", work/CAMERA.md rule 8); hit flash `level.enemy.flash`; numbers `level.number`. The camera is the build team's (rule 46, l.168: cameras and timing).
- Seam: none to make. The quality team reviews and files faults; it owns no camera code. The number's painted face waits on the interface kit (STAND-INS.md).

### 1.7 The statuses and pickups that level can show
- MEASURED in the replays, on the ground: gems tier 0 (8,469) and tier 2 (7), coins (280), pickups `food` Roast Haunch (8), `horn` Rallying Horn (7), `keg` Powder Keg (5), `phial` Stillwater Phial (11), chests `elite` (10) and `boss` (2); collected also `pouch`, `boss_gold_pile`, `breakable`.
- MEASURED, statuses laid on bodies: bleed, burn, chill, frozen (stun), rot, slow, push, and the mutation marks of Steel, Fire, Blight (stages of Steel, Frost, Holy, Blight, Fire were reached). Shock and Smite were not laid in these three runs (Thunder Bell was offered, not picked): not thereby absent.
- Pictures: none approved (MEASURED: no `PA*` key in `references/approved/`). Working: `references/drafts/round-3/clean/Rouge lite Game - Round 3 PA3 - Clean - 1672x941.png` and the same name with PA4; `references/kit/KIT-PARTS.md` section 3 (rows Status marks, Roast Haunch). STATED, kit/03 l.128: status marks have no picture yet, so a reference comes first. Fallback: the icon with a coded shadow; a tint.
- Today: `level.gem`, `level.coin`, `level.pickup`, `level.chest`. MEASURED, standins.ts l.17: `level.enemy.flash` draws "a slowed body's blue ring; a stunned body's dashed mark" and ends with "the painted hit flash and status marks". Bleed, burn, rot, chill, shock and smite have no stand-in.
- Seam: rows `gem`, `coin`, `pickup`, `chest`; a status mark beyond slow and stun needs a flag or a list on the `enemy` item: REQUESTS line R4.

### 1.8 The HUD and each screen a first run meets
- Pictures: `UI2-1 - HUD in a run wide screen`; `UI18-1 - HUD in a run on an iPad - 1448x1086`; `UI18-2 - HUD in a run on an upright phone - 941x1672` (settled: phone-boss-bar); `UI3-1 - Level up screen`; `UI13-1_m1..m5` chest opening, `UI13-2/3/4` peaks for one, three, five items; `UI14-1_m1..4`, `UI14-2_m1..4`, `UI14-3_m1..3`; `UI17-1 - Interface kit with the crimson wax seal - 1671x941`; `UI5-1 - Main menu` (settled: main-menu, title). No approved picture for the sideways phone HUD (MEASURED: none among the keys).
- Screens composed on main (MEASURED, `src/ui/layouts/`): title, main_menu, loadout, land_view, hud, boss_bar, boss_warning, teach_captions, level_up, chest, evolution, evolve_fuse_choice, banish_confirm, pause, restart_confirm, end_run_confirm, leave_prompt, controller_lost, defeat, victory. A first run of level 1 meets: title, main_menu, (land_view, loadout), hud, teach_captions, level_up, boss_warning, boss_bar, chest, evolution, pause, victory or defeat. The unit's keys cover hud, level_up, chest; main_menu, loadout and the rest belong to `screens-run` and `screens-menus` (Phase 4).
- Method (STATED, kit/03 l.135): the composed layouts of `research/round7/compose`; the interface kit parts of `references/kit/` (MEASURED: `parts/` 264 files, `kit_parts.json`, `KIT-PARTS.md`, `build_kit.py`); slicing per LR479; `research/round7/compose/STAND-INS.md` and `KNOWN-ITEMS.md`. Fallback: plain accessible controls.
- Today (MEASURED, `src/ui/paint.ts` l.1 to 10): faces and lines by `Graphics`, words by `Text` in the browser's `serif` (`STAND_IN_FACE`); "Vollkorn of styles.json is owed"; no kit part is loaded.
- Seam: `ScreenPainter` in `src/ui/paint.ts`: must learn to draw a nine-slice kit part and a loaded face. `src/ui/` is the build team's: REQUESTS line R5. The kit parts must be copied by a pipeline script into `public/assets/ui/` (the game loads nothing from `references/`, kit/06 l.280).

### 1.9 The light and the grade
- Target: `SC1`, `LA1`, `FX7-1`. Working still (never a critic target): `research/motion-test/results/Rougelite-Game - Motion Test 04 - ACE2 - Still - 1280x720.png`. Style controls: `references/drafts/round-2/clean/Rougelite-Game - Round 2 ACE1 - Clean - 1672x941.png`.
- Method (STATED, kit/03 l.149; kit/04-LOOK.md): the painted field, one light pass in `src/core` and `src/world`, weapons light the ground and the bodies, coded shadows, a grade a land; marks, shots and the outline drawn after the light. Light direction and temperature are UNKNOWN: read from the approved land pictures at the look sample, one preset a land, logged. Linear or sRGB blending: to measure, logged under Look lock. Fallback: no light map, a grade and coded shadows.
- Today: none. MEASURED: `src/core/renderer.ts` (40 lines) makes one `WebGLRenderer`, resolution 1, black background; no pass, no filter, no render texture. Frame time in software is 0.34 to 0.43 s at caps (kit/PROGRESS.md, Workspace), so a full-screen pass is a measured risk.
- Seam: must be made, in `src/core/` (look settings: the quality team's, one owner at a time) and `src/world/light/`. The view must give the light pass its layers (field, bodies, after-light): REQUESTS line R2.

## 2. The tools

### 2.1 What the kit names
- Image generation (STATED, kit/03-METHOD.md l.196): every painted part, and before it the references of things with no picture. "Always pass approved images as references. Limit: none stated, no cap on takes." Each picture is a new file with its recipe beside it; sources and recipes in `assets-src/<part>/`; working keys in `references/working/` and item sheets in `references/items/` (never critic targets). Video models never for a shipped frame (l.198). The tool on record: `generate_image`, STATED in kit/PROGRESS.md (Tool records) to take reference pictures, "Not called yet". The skill `reference-derby` is named for reference rounds.
- The ledger (STATED, kit/06-ASSETS.md l.321 to 323): one row a kept generated picture in root `ASSETS.md`: the file, the source pictures passed in (each by key or path), the prompt, the tool and its model, the date, the licence or terms. For stage 2 also the account and the plan (l.329).
- Terms of the tools (STATED, kit/06 l.325 to 328): logged in `ASSETS.md` in Phase 0 (tool, URL, date, video and web rights); clear restrictions flagged under "For Brandon to decide" without blocking work.
- Recipe (STATED, kit/06): `assets-src/<part>/RECIPE.md`: files, tool and version, inputs, prompt or command, takes, why kept, date. Loaded assets in `public/assets/`.
- Never pass in (STATED, kit/06): FX1 to FX3, MU1 to MU4, UI6-1, UI4-2, UI1-1, UI1-2, UI5-4, LA9, the Blender direction. No letters or numbers in a picture, no old title words (LR459), no active danger colour, original designs. Clean originals to pass in: `references/drafts/round-N/clean/`.
- Cutting and packing: "cut and packed a land by `pipeline/`" (kit/03 l.86). Prior scripts to lift from (MEASURED present, outside the sparse set): `research/motion-test/tools/slice.py`, `pack_atlas.py`, `record.mjs`, `measure.mjs`, `make_placeholders.py`; `research/round6/tools/mark_paint.py`, `arena_mark_plates.py`, `outline_overlap.py`, `enemy_edge_proof.py`; `references/kit/build_kit.py`.

### 2.2 What exists on main against what must be built first (MEASURED)

| Thing | On main `5e0d6de6` | Must be built, by |
|---|---|---|
| `src/world/` (floors, bodies, effects, marks, light) | 0 files | quality team, all of it |
| The picture seam in the level scene | none: `PartSink.add` takes shape names only | build team, on REQUESTS R1 |
| Sprite sheets and their loader | none: no `Assets.` in src; `Sprite` only in `src/scenes/test/view.ts`, from canvases | quality team (`src/world/sheets/`), with R1 |
| The painted field | none; coded tiles | quality team (`src/world/floors/`) |
| The light pass, the grade | none; `src/core/renderer.ts` is 40 lines | quality team (`src/core/` look settings, `src/world/light/`), with R2 |
| Cut and pack scripts in `pipeline/` | none; `pipeline/` = `data.mjs`, `report.mjs`, `lib`, `tests`, five `.tsv`, README (plan to data) | quality team (`pipeline/art/`) |
| `assets-src/<part>/`, `public/assets/` | 0 files | quality team |
| `parts/PARTS.json` and its check | 0 files; no `parts` npm script; PROGRESS reads Parts: none | the lead names the owner; my pick: the pack owner writes the check, the build team registers the 22 stand-ins (it is a Phase 2 gate line, kit/08 l.94 to 121) |
| Root `ASSETS.md` (ledger, terms) | missing | the lead (Phase 0 line owed), before the first kept picture |
| `kit/REQUESTS.md`, `kit/FAULTS.md` | missing | the lead creates both |
| Compare tools `crops`, `compare`, `sheet`, `seq`, `measure`, `pack` | not in `package.json` | quality team (`tools/` is whose: UNKNOWN, ask the lead; my pick: the pack owner) |
| Diagnostic views | `none`, `standins` (contract), `windows` (frame interface l.8) | `albedo`, `light`, `marks`, `edges`, `ids`, `hits`, `depth`: with R2 |
| A still of the real level at a replay second | `npm run still` draws "one frame of the test scene" (tools/still.mjs l.1); `src/scenes/level/dev/still.mjs` exists (build team's) | UNKNOWN whether it takes a replay and a tick at the four windows: R6 |
| Stand-in register in code | present: 22 ids, `standins.ts`, `STAND-INS.md`, `tests/scenes/level/standins.test.ts` | keep; a built part must drop its id (rule: a relabel never passes, kit/05 l.107) |
| Replays for fixed views | 3 of LA1.1 (`replays/`), all on stand-in rules | re-recorded after any merge that moves rules or data (replays/README.md) |
| Tests | `tests/scenes/level/` 8 files (floors, going, model, sim, standins, table, view) | new tests under `tests/world/` |

## 3. The quality team's split

### 3.1 Owners by folder (one group an agent, kit/05 l.52)

| Owner | Folders it owns | Never touches |
|---|---|---|
| Q1 sheets and pack | `pipeline/art/`, `src/world/sheets/`, `public/assets/` (written by script only), `tests/world/sheets/` | `pipeline/data.mjs` and the plan-to-data files, `src/scenes/`, `src/data/` |
| Q2 floors and props | `src/world/floors/`, `assets-src/floor-la1/`, `assets-src/props-la1/` | the above; `references/` |
| Q3 bodies | `src/world/bodies/`, `assets-src/body-<id>/` | the same |
| Q4 rider | `src/world/rider/`, `assets-src/rider/`, `assets-src/mount-destrier/` | the same |
| Q5 light and grade | the look settings in `src/core/` (one owner at a time), `src/world/light/` | `src/core/` files that are not look settings (`rng.ts`, `time.ts`, `math.ts`, `window.ts`, `config.mjs`) |
| Q6 marks | `src/world/marks/` | card shapes and numbers in `src/data/` |
| Q7 effects | `src/world/effects/`, `assets-src/fx-<weapon>/` | `src/sim/` |
| Q8 interface kit | `assets-src/ui-kit/`, `pipeline/art/ui_kit.*` | `src/ui/` (by R5 only) |
| Q9 compare and proof | `tools/` compare scripts if the lead grants it, `work/` proofs | everything else |

All: never `PLAN.md`, `game-plan/`, `references/`, `research/`, `prompts/`, `work/PICKS.md`; nothing of `src/sim`, `src/data`, `src/scenes`, `src/ui`, `src/app`, `src/capture`, `bots` (kit/05 l.18 to 53; rule 47).

### 3.2 Work packages, sizes and order

Sizes are agent-hours of one agent, my estimate (UNKNOWN until one is run; `working.agentMinutes` is 90 a task).

The first two hours (wave 1), so that one painted body moves on one painted floor inside the real level:

| # | Package | Owner | Hours | Needs of the build team | Done when |
|---|---|---|---|---|---|
| P0 | The lead's own: create `kit/REQUESTS.md` with R1 to R6, `kit/FAULTS.md`, root `ASSETS.md` with the terms row of the image tool | lead | 0.3 | — | files on main |
| P1 | Seam: `PartSink` gains a picture part; `view.ts` draws it as a pooled `Sprite`; a row may ask `world.<kind>` first and fall to its stand-in when none is registered | build team (scene owner) | 1.0 | R1 | a registered texture shows in the level; stand-in tests still pass |
| P2 | Pack: `pipeline/art/pack.mjs` (cut by alpha, trim, pack to sheets of at most 4096, write a JSON of frames with anchors), `src/world/sheets/` loader and a register `world.register(kind, look, form) → frames`; npm `pack` | Q1 | 1.5 | R1 (the shape of a picture part) | a test sheet loads headless; file sizes logged |
| P3 | Floor: one flat calm floor of Borderland Keep by image generation (LA1 and a D1 flat floor passed in), mirrored and repeated, as a reference shown to Brandon, then the field | Q2 | 1.5 | R1 row `ground` | still at four windows beside `LA1` |
| P4 | Body: Boar Raider (EN1-1): key poses, cut, packed, moved pose to pose with coded shadow, squash and tilt | Q3 | 2.0 | R1 row `enemy` | still and a 5 s clip in the real level |

P1, P2, P3 and P4 start together: P3 and P4 make pictures while P1 and P2 make the path, and meet at about 1.5 h. If R1 is late, P2 proves the path in `src/scenes/test` is NOT allowed (build team's folder): it proves it in a page of its own under `src/world/sheets/dev/`.

What follows (wave 2, about 2 to 6 h; then wave 3):

| # | Package | Owner | Hours | Needs |
|---|---|---|---|---|
| P5 | Rider and Destrier in layers (KN1-1, MO1-1) | Q4 | 2.5 | R1 row `rider` |
| P6 | Light pass, shadows, grade for land 1; linear or sRGB measured; frame time measured in software and on a GPU | Q5 | 2.5 | R2 |
| P7 | Marks by code per LR160, four shapes, the FX6 set | Q6 | 2.0 | R1 rows `hazard`, `warning`, `arena`, `ring` |
| P8 | Gargoyle Hound; then elite rim on both regulars | Q3 | 1.5 | — |
| P9 | Ironclad Captain, Giant Boar Raider, Siege-Breaker Ogre | Q3 + one more | 3.0 | — |
| P10 | Props (crate, food barrel), gems, coins, four pickups, chests | Q2 | 2.0 | R1 rows |
| P11 | Greatsword effect first (the one weapon every first run holds), then the other three starters, then the six open weapons | Q7 | 1.5 + 4.0 | R3 |
| P12 | Deaths, hit sparks, blood on and off (FX4-2, FX4-3) | Q7 | 1.5 | — |
| P13 | Interface kit sliced per LR479, HUD, Level up, chest at four windows; Vollkorn | Q8 + build team | 3.0 | R5 |
| P14 | Status marks: reference first, then the marks | Q7 | 1.5 | R4 |
| P15 | Compare tools (`crops`, `compare`, `sheet`), the four fixed views set, the replay committed | Q9 + lead | 1.5 | R6 |
| P16 | Look lock written in kit/PROGRESS.md; parts register lines for every built part | Q1 + lead | 1.0 | — |

Sum: about 34 agent-hours of work for the whole unit (6.3 in wave 1, 27.5 after). The clock counts team time, not agent-hours (rule 7): with eight agents at once that is about 5 to 6 clock hours, against the spread line of 4.5 h (section 4).

### 3.3 Lines for kit/REQUESTS.md (quality team → build team, through the lead)

- R1 (blocks P3, P4; wave 1). `src/scenes/level/table.ts`, `view.ts`, `kinds.ts`: add a picture part to `PartSink` (a texture frame by name, x, y, scale x and y, rotation, tint, alpha, anchor) and draw it with pooled sprites; let each row ask a register of `src/world/` for `(kind, look, form)` before it lays its stand-in, so a part with no picture still draws and still flags itself. Keep `standIns()` true to what is drawn.
- R2 (blocks P6). `view.ts` and `src/contracts/level-scene.ts`: three layers the light pass can take apart (field and props; bodies and effects; after-light: marks, shots, outline, numbers), and the diagnostic names `albedo`, `light`, `marks`, `edges` in `setDiagnostic`.
- R3 (blocks P11). `src/sim/contract/` and the scene's model: the casts of the rider's weapons reach the scene (weapon id, form, rank, the hit shape, start and end tick, the shots in flight), as STAND-INS.md l.25 says is owed.
- R4 (blocks P14). The scene's model passes a body's shown statuses (bleed, burn, chill, frozen, rot, shock, smite, slow) as flags or a small list on the `enemy` item.
- R5 (blocks P13). `src/ui/paint.ts`: draw a nine-slice kit part from `public/assets/ui/` by the part name the layout already carries; load Vollkorn from a committed file.
- R6 (blocks every proof). A command that draws the real level from a committed replay at a given tick in a named window to a PNG (the four windows), and a clip of N seconds; say if `src/scenes/level/dev/still.mjs` already does it.

### 3.4 The first wave, as mails

To the build team's scene owner (REQUEST R1, through you): "Order: open the picture seam of the level scene now, ahead of your Phase 2 queue; it is 1 hour and unblocks the quality team. Folders: `src/scenes/level/` only (`table.ts`, `view.ts`, `kinds.ts`, its tests). Add to `PartSink` a picture part (frame name, x, y, sx, sy, rot, tint, alpha, anchor) drawn with pooled sprites, and let each row ask `src/world/index.ts` `lookFor(kind, look, form)` before its stand-in; with nothing registered the level must draw exactly as today and `standIns()` must say so. Do not touch `src/world/`. Proof: `npm test` green, and one still of the real level with a plain test texture on the Boar Raider at wide 1920x1080, iPad 2048x1536, upright phone 1179x2556, sideways phone 2556x1179. Branch `agent/seam-pictures`. Mail SEAM <rev> within 60 minutes."

To Q1, sheets and pack: "Order: build the path a picture takes from a source file to the screen. Folders: `pipeline/art/`, `src/world/sheets/`, `public/assets/` (by your script only), `tests/world/sheets/`; never `pipeline/data.mjs` or its files, never `src/scenes/`. Lift from `research/motion-test/tools/slice.py` and `pack_atlas.py` (read, do not edit). Deliver `npm run pack`: cut by alpha, trim, pack to sheets no larger than 4096, a JSON of frames with anchors and the source's hash; a loader and `lookFor(kind, look, form)` in `src/world/`; measure and log the texture format choice (PNG against WebP: size, load time, edge quality) since kit/06 l.354 leaves it UNKNOWN. No file of 50 MB or more. Proof: a test sheet drawn in the real level through the seam (or in your own page under `src/world/sheets/dev/` if SEAM is not in yet) at wide 1920x1080, iPad 2048x1536, upright phone 1179x2556, sideways phone 2556x1179. Mail PACK <rev> within 90 minutes."

To Q2, floors: "Order: the floor of Borderland Keep. Folders: `src/world/floors/`, `assets-src/floor-la1/`. First a reference: one flat, calm floor by image generation with `references/approved/… LA1 - Land 1 Borderland Keep` and one flat floor of `references/drafts/round-6/extra/ground/D1-floors/` passed in (kit/03 l.79, LR330, LR323); no letters, no danger colour; every kept take gets `RECIPE.md` beside it and a row in `ASSETS.md`. Then lay it mirrored and repeated, never stretched, behind the row `ground`. Never pass a rejected direction (kit/06). Proof: the floor alone, then the real level on it, at wide 1920x1080, iPad 2048x1536, upright phone 1179x2556, sideways phone 2556x1179, each beside `LA1` and `SC1`; the floor reference goes to Brandon in the next status. Mail FLOOR <rev> within 90 minutes."

To Q3, bodies: "Order: one body finished before any second: the Boar Raider (`enemy_la1_boar_raider`, radius 0.2 L, 32 px across at wide). Folders: `src/world/bodies/`, `assets-src/body-la1-boar-raider/`. Read `game-plan/ENEMIES-animation.md` whole. Key poses by image generation with `references/approved/… EN1 - Borderland Keep regular enemies 1 to 5` passed in (tile EN1-1, take 2); cut and packed by Q1's `npm run pack`; moved pose to pose (LR39) with coded shadow, squash and tilt; the fallback after 3 tries is whole painted keys (kit/03 l.65, l.86). Recipe and ledger row for each kept take. Proof: the real level from `replays/la1-1-none-seed-0.json` with painted boars on the painted floor, a still at wide 1920x1080, iPad 2048x1536, upright phone 1179x2556, sideways phone 2556x1179 beside `EN1` and `FX7-1`, and a 5 second clip. Mail BODY <rev> within 120 minutes."

## 4. The clock and the gate

- STATED, quality-bar rule 8 (l.37): the clock "starts when the first scene has no placeholder left in it". Rule 7 (l.35): it runs while the quality team is working. Rule 9: no more than half before the build team has finished. MEASURED, `kit/CLOCK.json`: `hours 36, gameHours 18, filmHours 18, usedHours 0, startedAt null, running false`; STATED, kit/PROGRESS.md (Clock), the tick of Dec 2, 11:51 PM MT reads "not running (not started: no unit is free of stand-ins yet)".
- What that means for the order. Read to the letter, the clock cannot start until LA1.1 holds no stand-in. 22 ids today, of which the weapon trace and the status marks wait on R3 and R4. So all of wave 1 and most of wave 2 run before the clock starts, and none of it is counted. Two things follow. (a) The cheap hours are now: breadth of the sample (every body, every effect, the HUD) should be finished to the last stand-in before the clock opens, since the 18 game hours then pay for 17 more units. (b) The spread trigger "a quarter of the game's quality hours = 4.5 h" (kit/08 l.129) cannot fire while the clock is at 0; only "Brandon says the sample looks good" can. That is a decision for the manager (section 5, D1).
- Rule 35 (l.121): a placeholder anywhere in a scene holds its score at 4 or less. Rule 54: a scene is never marked finished while quality hours remain. Rule 51: while cameras and timing still move, the quality team judges on the fixed views.
- Phase 3's gate lines (STATED, kit/08 l.132): comparison images committed; "Look lock" written in `kit/PROGRESS.md` (settings; what worked and its cost; recipes for a floor and its props, a body of each class with key poses and layers, a weapon effect, a ground mark, light and grade, an interface kit part sliced per LR479, how a picture is checked beside its approved picture); score and faults in `kit/FAULTS.md`. Brandon receives the sample beside its approved pictures, a short clip, the live address.
- While the comparison sets are missing (STATED, kit/07-QUALITY-BAR.md l.125 to 131): `anchors/` has no sets; every unit reads `not scored: no comparison sets`; no unit gets a score; his eye at the play reviews is the pass. Fresh reviewers still find faults (rules 38 to 45) and run R1 to R8; rule 44 uses the rejected directions in place of `SENT-BACK.md`. At 18 game hours used, the quality check runs with `not scored (no comparison sets)`.
- How a picture is checked meanwhile: the four fixed views of `units.sample.views` (still 1 upright phone, densest crowd; still 2 wide, last boss with marks; still 3 iPad, Level up hand; still 4 upright phone, chest opening; the clip of the level's opening from a committed replay), each set side by side with its approved key at the same size, plus crops at 100% (reviewers see at most 1024 px a side unscaled, kit/PROGRESS.md Workspace). MEASURED from the replays, candidates for the views: densest crowd of `la1-1-none-seed-0` is 142 bodies at tick 35,384; the last boss enters at 600 s. The compare commands do not exist yet (P15).

## 5. Decisions, money, risks

### 5.1 Brandon's or the manager's to decide (my pick in brackets)
- D1. When the clock starts and when the team spreads, given rule 8 to the letter keeps it at 0 through the whole sample. [Manager: keep rule 8 as written; spread on Brandon's word at the sample's play review, or when the last stand-in of LA1.1 is gone, whichever is first.]
- D2. "The starting weapons": the four starters, or all ten a first run can be offered (MEASURED). [All ten by the gate; Greatsword first, the three other starters second, the six open ones third; evolved forms belong to `arsenal`.]
- D3. The run floor has no approved picture (LR323). [Show Brandon one flat floor reference in the next status; build on it meanwhile.]
- D4. Props, pickups and status marks have working pictures only, none approved. [Same: reference first for status marks; PA3, PA4, PR sheets as working references; flag in the status.]
- D5. The ground view, flat or tilted (LR230, open). [Flat.]
- D6. The MO1-1 reading "to confirm". [Destrier, top left of six, as the file name says.]
- D7. Texture format and source size (kit/06 l.354 UNKNOWN). [Lossless WebP sheets of at most 4096, source drawn at 4 times the wide-window size of a body, one set; Q1 measures and logs.]
- D8. Typeface Vollkorn file and licence in the repo. [Commit the OFL file; row in ASSETS.md.]
- D9. Who owns `parts/PARTS.json` and `tools/` compare scripts. [Q1 the check; the lead merges.]
- D10. The comparison sets (Partner puts proposals to Brandon Dec 3). [No action by the team; score lines stay `not scored`.]
- D11. Terms and account of the image tool for stage 2 (kit/06 l.329). [Lead logs the terms row now; account and plan asked of Brandon in a status, not blocking.]

### 5.2 Money and credits
- ElevenLabs: 0; "No ElevenLabs call, not even a test, until Brandon states a number" (AGENTS.md l.32, l.182; kit/06 l.346). Nothing in this unit needs sound.
- Pictures: the kit counts and caps nothing. kit/03 l.196: "Limit: none stated, no cap on takes." AGENTS.md l.75: "Brandon has stated no cap on rounds, QA passes, gauntlet passes, takes of a picture or a sound…". kit/08 calls a paid call an ElevenLabs call. What a take costs in Computer credits is UNKNOWN to the kit and to me; the only bound the kit gives is the loop's end by rules 16 and 17 and the fallback after 3 tries (kit/03 l.65).
- A new Vercel project or a paid extra is a spend: the Partner's.

### 5.3 Risks
1. No picture seam, and it sits in the build team's folder while that team is twelve agents deep in Phase 2: `src/scenes/level/table.ts` l.3, l.647 to 663; rule 47 (quality-bar l.172). Wave 1 stalls without R1 first.
2. Weapon effects cannot be drawn truthfully: `src/scenes/level/STAND-INS.md` l.25; model.ts l.302. Needs a contract change (R3); until then `level.weapon.trace` stays and the clock cannot start.
3. No ledger and no terms row: root `ASSETS.md` missing against kit/06 l.321 to 328 (a Phase 0 line). The first kept picture would be unrecorded.
4. Clock deadlock: rule 8 (quality-bar l.37) against the spread line (kit/08 l.129); CLOCK.json `running false`.
5. Light pass cost: frame 0.34 to 0.43 s in software at caps (kit/PROGRESS.md Workspace); `src/core/renderer.ts` has no pass. A filter over 2556x1179 may fail the frame budget: measure on a GPU before locking.
6. Small bodies: 32 px across at wide for a regular (radius 0.2 L). Painted detail of EN1 will not survive; the outline pair and value contrast carry the read (kit/04 l.159). Judge at game size, not at sheet size.
7. Phase 2 moves the scene under the quality team: every merge that moves rules or data re-records the replays (replays/README.md), which moves the fixed views. Set the views after the seam, and pin them (kit/02, The units).
8. No approved picture for the floor, props, pickups, statuses or the sideways phone HUD (section 1.2, 1.7, 1.8): his eye is the only pass there.
9. `parts/PARTS.json` is missing though Phase 2's gate asks every part registered (kit/05 l.106 to 108, l.242); a built part with no register line cannot pass the placeholder check.
10. One owner of `src/core/` at a time (kit/05 l.52): the light owner and the build team's window and time files share the folder; name the look files (`src/core/look/`) in the first mail.
11. Proof command: `npm run still` draws the test scene (tools/still.mjs l.1), not the level from a replay; without R6 no owner can send the still asked of him.
