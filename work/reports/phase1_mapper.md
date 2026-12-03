# Reports of the mapper (/root/phase1_mapper), newest on top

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
