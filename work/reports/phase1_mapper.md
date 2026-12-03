# Reports of the mapper (/root/phase1_mapper), newest on top

## PARTS 2: the register by the table of kit/03 (Dec 3, 2026, 1:52 AM MT)

Ordered by the lead at 1:28 AM MT (the manager's BUILD-19, answer 1). Branch `agent/parts`, over R1 `20bbc10`, with main `3da2954` merged in (two merges, no rebase). Files: `pipeline/parts.mjs`, `parts/PARTS.json`, `tests/tools/parts.test.ts`, this file. `package.json` is not touched again; `src/data/MANIFEST.json` is not moved.

### What changed

- The script reads four sources more: `references/kit/kit_parts.json` (the 64 pieces of the interface kit and the 147 icons in their 14 classes), the table of `kit/03-METHOD.md` (its 13 rows and their units, read from the file, not typed), `src/scenes/level/standins.ts` with the floors of the lands after the first, and the plan tables of `src/data/plan-tables/` (statuses, pickups, chests on the field).
- Every part has a `row` (one of the 13 of the table) beside its `kind`, `unit`, `state`, `file` and `hash`. The register's head holds `rows`: each row with its name, its units, its count and its count by state.
- `npm run parts -- --check` fails on a row of the table with no part (`emptyRows` of the record), and prints the count by kind beside the data's and the count by row.
- The music is counted once: the kind `music_line` is struck in its one line; its 24 lines of R1 are kept and marked `gone` (nothing is removed); the 24 ids are among the 1,356 `sound_cue`. Every sound part is unit `game`.
- A state moves by one way only: `npm run parts -- --state <kind>:<id>=built [...]` (states: `stand-in`, `built`, `passed`). Making the register again never moves a state, so a piece the quality team has built stays `built` and passes the check. A test moves one part to `built` and holds that the check finds no fault and the row counts it.

### MEASURED: by row of the table of kit/03-METHOD.md (`npm run parts -- --check`, exit 0, on `74e879e` with the work)

| Row of the table | Parts | Kinds in it |
|---|---|---|
| The shared look | 9 | `scene_stand_in` 9 (the flash, the hazard and warning paint, the arena, the two sparks, the burst, the ring, the number) |
| The first level of Borderland Keep | 18 | the parts marked `sample: true`, which stand in their own rows too: body 5, attack 2, land_ground 1, weapon 4, weapon_effect 4, mount 1, scene_stand_in 1 (the knight) |
| The floor and the props of a land | 20 | land_ground 8, scene_stand_in 12 |
| The bodies of a land and their motion | 268 | body 176, attack 87, scene_stand_in 5 |
| The knight, the mounts, the armour looks and dyes | 72 | mount 9, armour 19, dye 24, horse_cloth 6, banner 13, scene_stand_in 1 (`level.rider`) |
| The mutation lines and their stages | 18 | mutation_stage 18 |
| The weapons, evolved forms, fusions and their effects | 85 | weapon 18, evolved_form 18, fusion 6, weapon_effect 42, scene_stand_in 1 |
| Relics, pickups, chests on the field, statuses | 30 | relic 12, pickup 6, field_chest 2, status 6, scene_stand_in 4 |
| The screens of a run | 153 | screen 21, screen_stand_in 61, card_frame 7, kit_piece 64 |
| The menu screens | 151 | screen 26, screen_stand_in 125 |
| Icons | 147 | icon 147 |
| Sound events | 1356 | sound_cue 1356 |
| The showcase film | 1 | film 1 |

Total 2310 parts in 25 kinds (the 12 rows without the first level sum to 2310; the first level's 18 are among them), register and data equal kind by kind; every state `stand-in`; 24 lines kept marked `gone`. By unit: land-1 34, land-2 34, land-3 34, land-4 35, land-5 35, land-6 35, land-7 36, land-8 36, arsenal 169, rider 90, screens-run 193, screens-menus 204, game 1365, sample 9, film 1.

By kind, register and data equal in each: body 176, attack 87, land_ground 8, weapon 18, evolved_form 18, fusion 6, weapon_effect 42, relic 12, pickup 6, field_chest 2, status 6, mount 9, mutation_stage 18, armour 19, dye 24, horse_cloth 6, banner 13, card_frame 7, screen 47, screen_stand_in 186, kit_piece 64, icon 147, scene_stand_in 32, sound_cue 1356, film 1.

### MEASURED: the tests

- `npx vitest run tests/tools/parts.test.ts tests/scenes/level/parts.test.ts` on `74e879e` with the work: 2 files, 19 passed, 0 failed (15 of them in `tests/tools/parts.test.ts`). `npx tsc --noEmit`: exit 0. `npm run build`: exit 0.
- `npm test`, whole, on `e80ec97` with the work (main `f878077` merged; main's two commits since move `kit/` only): 166 files, 2228 passed, 1 failed, 32 skipped. The one failure is not of the parts: `tests/scenes/level/going.test.ts`, "ends no going in sight", timed out at 5000 ms while the whole suite ran; run alone right after it passes in 2604 ms (7 of 7). The whole suite was not run again after the second merge.
- The test counts each kind a second time by its own code, from the files, not through the script: the kit's own summary for the pieces and the icons, the plan tables for the statuses, pickups and chests, `everyStandIn()` of `src/scenes/level/parts.ts` for the scene's ids, the 13 rows of the table read from `kit/03-METHOD.md`.

### PICKS (each behind one list of the script, to be struck or moved in one line)

1. The film: one part, `film:film`, by the unit's key in `config/showcase.json`, until the film addendum names its shots (kit/03 l.59).
2. A part has one row and one unit. The first level's parts keep their own row and unit and carry `sample: true`; the row "first level" counts those (kit/03 l.48). Marked: the ground of LA1, the five bodies of level 1 and their attacks, the knight, the mount that Start opens, the four weapons whose plan cell begins "Starter" and their effects.
3. The kit's pieces stand in the row of a run's screens, unit `screens-run`: both halves use them and the sample needs them first (kit/03 l.55).
4. One `weapon_effect` a form: 18 weapons, 18 evolved forms, 6 fusions, 42 (kit/03 l.53).
5. The knight is `scene_stand_in:level.rider`, unit `rider` (kit/03 l.51); the plan gives him no id.
6. The scene's ids are placed in rows by the list `SCENE_ROWS`; a thing every land uses is unit `game` (the lead's ruling Q1 of 12:47 AM MT).
7. The icons' units by the list `ICON_CLASSES`: weapons, evolved, fused and relics are `arsenal`; the rest `screens-run` or `screens-menus` (kit/03 l.57). The kit names 8 Stats icons for a count of 17; they are numbered 1 to 17.
8. Statuses 6, pickups 6, chests on the field 2: read from the plan tables of `src/data/plan-tables/` (kit/03 l.54).
9. `music_line` is struck, not deleted: its 24 old lines stay, marked `gone`.

### NOT DONE

- "The screens a first run meets" (kit/03 l.48) are not marked `sample`: the data holds no list of them. UNKNOWN which they are until an owner names them.
- No part is `built`: the script never moves a state by itself, and no owner has named a built piece. The quality team moves one with `--state`.

## R1, the parts register: second rev (Dec 3, 2026, 12:45 AM MT)

One kind more than the first rev below, asked by the scene's owner (his mail of 12:37 AM MT): `scene_stand_in`, the stand-in lines the level scene declares of itself in `src/scenes/level/STAND-INS.md` (read as it stands; the file is the scene owner's and the script only reads the code-marked id that opens each table row). Unit `game`: a line of the scene is drawn in every land.

MEASURED (`npm run parts -- --check`, exit 0): 2056 parts in 19 kinds, every state `stand-in`; the 18 kinds of the first rev are as in the table below, and `scene_stand_in` is 22 in the register and 22 in the data, equal; total 2056 and 2056, equal. The test reads the 22 a second time by its own code (`dataCounts`).

Ids, as the owners asked: a land's ground is `land_ground:LA2`; a body is `body:<id of src/data/enemies>`; a scene's line is `scene_stand_in:<id>` (for example `scene_stand_in:level.hazard`). In the record `out/work/parts/check.json` the ids of `missing`, `extra`, `gone` and `badState` are written `<kind>:<id>`.

PICK 2 gains the kind; PICK 7 gains: of the scene's file every table row whose first cell is an id in code marks is a part, and nothing else of the file.

## R1, the parts register: first rev (Dec 3, 2026, 12:36 AM MT)

Branch `agent/parts`, from main `7d93ec3d`. Files: `pipeline/parts.mjs`, `parts/PARTS.json`, `tests/tools/parts.test.ts`, one line of `package.json` (`"parts": "node pipeline/parts.mjs"`), this file.

### What it holds

- `npm run parts`: makes `parts/PARTS.json` from `src/data/` and `research/round7/compose/STAND-INS.md` (read from the tree, or by `git show HEAD:` where the clone does not hold it). One line a part: `id`, `kind`, `unit`, `state`, `file`, `hash`.
- `npm run parts -- --check`: exit 0 only when the committed register and the data agree part by part; prints the register's count beside the data's by kind; writes the record `out/work/parts/check.json` (`register.total`, `register.byKind`, `register.byState`, `data.total`, `data.byKind`, `missing`, `extra`, `gone`, `badState`), which is the seam the tools agent asked for the gate's M2 (his mail of 12:50 AM MT by his clock).
- `npm run parts -- --count`: the table, nothing written.
- The three rules, each held by a test: nothing is removed (a part the sources no longer name keeps its line and gains `"gone": true`); the script never moves a state (a new line is `stand-in`, a line that is there keeps its state; a state that is none of the three is refused); a kind is struck in one line (`on: false` in `KINDS`, `pipeline/parts.mjs`).

### MEASURED: the count by kind, the register beside the data (`npm run parts -- --check`, exit 0)

| Kind | Register | Data | |
|---|---|---|---|
| `body` | 176 | 176 | equal |
| `attack` | 87 | 87 | equal |
| `land_ground` | 8 | 8 | equal |
| `weapon` | 18 | 18 | equal |
| `evolved_form` | 18 | 18 | equal |
| `fusion` | 6 | 6 | equal |
| `relic` | 12 | 12 | equal |
| `mount` | 9 | 9 | equal |
| `mutation_stage` | 18 | 18 | equal |
| `armour` | 19 | 19 | equal |
| `dye` | 24 | 24 | equal |
| `horse_cloth` | 6 | 6 | equal |
| `banner` | 13 | 13 | equal |
| `card_frame` | 7 | 7 | equal |
| `screen` | 47 | 47 | equal |
| `screen_stand_in` | 186 | 186 | equal |
| `sound_cue` | 1356 | 1356 | equal |
| `music_line` | 24 | 24 | equal |
| `total` | 2034 | 2034 | equal |

Every state is `stand-in`. In the test the data's side is read a second time, by the test's own code and not through the list of kinds of the script (`tests/tools/parts.test.ts`, `dataCounts`); for the stand-in lines the second side is the count `STAND-INS.md` states of itself (186 lines on 45 screens).

### PICKS (all in `pipeline/parts.mjs`; none is a number of the game)

1. What a part is: a thing drawn or heard, the cues and the music lines included; no string, no setting (the lead's pick and mine until the manager answers; `kit/05-ARCHITECTURE.md` l.106 to l.108 and l.242 do not say). The pick is the list `KINDS`.
2. The kinds registered: body, attack, land_ground, weapon, evolved_form, fusion, relic, mount, mutation_stage, armour, dye, horse_cloth, banner, card_frame, screen, screen_stand_in, sound_cue, music_line. Not registered and why: `status` and `pickup`, since `src/data/` holds no table of either (the kinds stand in the list with `on: false` and the words of what they wait for). Not in the list at all: the levels (a level is its land's parts laid out, no thing drawn of its own), the achievements, the pieces of the interface kit (`src/data/ui/kit_parts.json`: painted already; a screen is the part and its stand-in lines say what is not final), the strings, the settings.
3. A part's key is `<kind>:<id>`: an id may stand in two kinds (the 24 music lines carry the ids of their cues).
4. `land_ground`: one line a land for its floor and props, since the data names no prop by id.
5. The unit of a part (`config/showcase.json`, `units.*.covers`): bodies, attacks and ground to their land; weapons, forms, fusions, relics to `arsenal`; mounts, mutation stages, armour, dyes, horse cloths, banners to `rider`; card frames to `screens-run`; a screen and its stand-in lines to the half that lists it (the two packs' screens of `STAND-INS.md` that neither list holds go to `screens-menus`). A cue: by the first source row the data names for it (`WPN` arsenal; `RUN` screens-run; `MNU`, `STO` screens-menus; `RID` rider, the pickups' group `P` arsenal), else the land its name carries, else `game` (shared by every land: 370 cues and music lines). One unit a part, where `kit/00-README.md` l.63 says "the units that use it".
6. The file hash: `parts/FILES.tsv` (id, tab, path; not there yet) names the one file a part is drawn or heard from; the script hashes it (sha256). No part has a file of its own named today, so every `file` and `hash` is null. `kit/05` l.107 asks that "the hash changed since it was one": from null to a file's hash is a change; a stand-in drawn by code gets its line in `FILES.tsv` from the owner who draws it.
7. The stand-in lines: the 186 lines of Part 2 of `STAND-INS.md` that the file counts as stand-in lines. Not registered: the four lines `Held by the lead` and the one `Shared line` (they carry no `<screen> <line>` name), and Part 1's 135 kit entries.

### NOT DONE

- The parts check of `kit/05` l.107 for a part that is no longer a stand-in (state moved, hash changed, no flagged pixel or code path left, the `standins` view): Phase 4's; here every part is a stand-in.
- `parts/FILES.tsv` and a way for an owner to move a state by a command (today a state is moved by editing the line; the script keeps it).
- The statuses and the pickups, until the data gives each a table.

### QUESTIONS, each with my pick

1. A cue or a part that every land uses: unit `game`, or a list of units? Pick: `game` until the manager says; the register has room for a list if he wants one.
2. Are the five lines of `STAND-INS.md` without a line name (four of the lead, one shared) parts? Pick: no, until one has a name the register can hold.
3. Is row `main_menu 181` still a stand-in after addendum 006 (`kit/addenda/006-the-packs-icon.md`, point 5: "ended by this addendum; the file stays as written")? Pick: its line stays, state `stand-in`, since nothing is removed and this script moves no state; the owner of Main moves it when the door draws `icon.packs`.
