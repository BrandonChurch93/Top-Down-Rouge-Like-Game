# Run report

Root: `/tmp/dk_try` (check only)

## Groups

- lead: LR231 to LR237, 7 rows
- kit: LR238 to LR247, 10 rows
- bodies: LR248 to LR267, 20 rows
- strips: LR268 to LR297, 30 rows
- screens: LR298 to LR320, 23 rows
- later: LR321 to LR332, 12 rows

## Checks

| Check | Result | Detail |
|---|---|---|
| row files are well formed | PASS | 102 rows in 6 groups |
| the fit of strings by `dk.tests.check_text_real` (the plan's check of text fit from Nov 30, 2026) | PASS | exit 0; ERRORS: none; old against new: 886 fits, verdict differs in 1 |
| the old `game-plan/model/check_text.py`, kept as the record | LIST | refused: line 528 menu.codex.tab_bestiary: 1 lines at 7 chars a line, room 68/13/1: `BESTIARY`. Taken, because the old length model counts a capital as 0.66 of the size and gives 8 capitals at 13 pt 7 characters a line; the real face sets `BESTIARY` at 64.9 pt in the true room of 68 pt (the lead, 3:18 AM MT; L15 (3) as amended) |
| the tell key entries carry final numbers, and the JSON still parses | PASS | no label to replace |
| the lead's files that research/round7/lead/ already holds are the lead's current copies | PASS | 20 the same |
| no placeholder left in game-plan/, references/, prompts/, PLAN.md | PASS |  |
| the key line kept in each header of references/kit/ (revision 3.2) | LIST | references/kit/CHANGES.md:5, references/kit/KIT-PARTS.md:5, references/kit/build_kit.py:8 |
| paths set right in the new rows (ruling I14); the row files still carry the old ones | LIST | LR248 (research/round7/reports/lead/) x1; LR251 (research/round7/reports/lead/) x1; LR261 (research/round7/reports/lead/) x1; LR262 (research/round7/reports/lead/) x1; LR263 (research/round7/reports/lead/) x1; LR264 (research/round7/reports/lead/) x1; LR265 (research/round7/reports/lead/) x1; LR267 (research/round7/reports/lead/) x1 |
| LR numbers run from LR222 to LR332, no gap, no double | PASS | 111 rows |
| rows stand in the order lead, kit, bodies, strips, screens, later | PASS | lead LR231 to LR237 (7), kit LR238 to LR247 (10), bodies LR248 to LR267 (20), strips LR268 to LR297 (30), screens LR298 to LR320 (23), later LR321 to LR332 (12) |
| every new row has exactly four cells | PASS |  |
| every new row closes with `PROPOSAL of Project Planner.` | PASS |  |
| no long dash in a new row | PASS |  |
| every LR cited in the new rows exists | PASS |  |
| no final number written by hand past the kit rows | PASS |  |
| every game-plan/, references/ or prompts/ path in the new rows exists | PASS |  |
| paths a new ruling brings into being | LIST | game-plan/layouts/: made under LR231; no layout file is in the repo yet |
| paths outside the repo | LIST | dk_compose/dk/tests/check_text_real.py, dk_compose/list/text_file_edits.md, dk_compose/list/text_fit.md |
| paths under research/round7/ (the lead commits them; not failed) | LIST | 61 paths: 36 are in this checkout, 25 are not yet (list in the run report) |
| the three scripts' own stop tests pass on a second run | PASS |  |
| a second run of integrate.py changes nothing | PASS |  |

## Paths under research/round7/ cited by the new rows that are NOT in this checkout

- `research/round7/lead/proof/tabs_mock.png`
- `research/round7/reports/competitor_buttons_measurer/notes.md`
- `research/round7/reports/competitor_buttons_measurer/notes_controls.md`
- `research/round7/reports/faults_bodies_a/camo_both.jpg`
- `research/round7/reports/faults_bodies_c/veteran_v2.md`
- `research/round7/reports/faults_screens_a/faults_new.jsonl`
- `research/round7/reports/faults_screens_b/faults_new.jsonl`
- `research/round7/reports/faults_strips_a/faults_new.jsonl`
- `research/round7/reports/rulings_drafter_bodies/jitter_veteran.json`
- `research/round7/reports/rulings_drafter_bodies/notes.md`
- `research/round7/reports/rulings_drafter_bodies/proof/camo_exclude.json`
- `research/round7/reports/rulings_drafter_bodies/proof/camo_exclude.py`
- `research/round7/reports/rulings_drafter_bodies/proof/head_dummies.jpg`
- `research/round7/reports/rulings_drafter_bodies/proof/head_dummies.json`
- `research/round7/reports/rulings_drafter_bodies/proof/head_sizes.json`
- `research/round7/reports/rulings_drafter_bodies/proof/head_variants.jpg`
- `research/round7/reports/rulings_drafter_bodies/proof/head_variants.json`
- `research/round7/reports/rulings_drafter_bodies/proof/head_variants.py`
- `research/round7/reports/rulings_drafter_bodies/proof/part_dummies.json`
- `research/round7/reports/rulings_drafter_bodies/proof/ring_scan.json`
- `research/round7/reports/rulings_drafter_screens/test.log`
- `research/round7/reports/screen_compose_pilot/notes.md`
- `research/round7/reports/second_pass_assembler/needs_ruling.md`
- `research/round7/reports/white_hart_judge/six_place_kitbox.py`
- `research/round7/tools/`

## Paths under research/round7/ cited by the new rows that are in this checkout

- `research/round7/`
- `research/round7/compose/`
- `research/round7/compose/dk/measure.py`
- `research/round7/compose/styles.json`
- `research/round7/lead/DECISIONS-SECOND-PASS.md`
- `research/round7/lead/KIT-GAP-RULINGS.md`
- `research/round7/lead/KIT-RULINGS.md`
- `research/round7/lead/RULINGS-3.md`
- `research/round7/lead/RULINGS-4.md`
- `research/round7/lead/RULINGS-5.md`
- `research/round7/lead/RULINGS-ON-REPORTS.md`
- `research/round7/lead/mail/REF-CHAT-0202.md`
- `research/round7/lead/proof/head_targets.jpg`
- `research/round7/reports/faults_bodies_a/notes.md`
- `research/round7/reports/faults_bodies_a/quick.py`
- `research/round7/reports/faults_bodies_b/notes.md`
- `research/round7/reports/faults_bodies_c/notes.md`
- `research/round7/reports/faults_bodies_c/prove_v2.json`
- `research/round7/reports/faults_bodies_c/veteran_check_v2.py`
- `research/round7/reports/faults_plates/notes.md`
- `research/round7/reports/faults_screens_a/notes.md`
- `research/round7/reports/faults_screens_b/`
- `research/round7/reports/faults_screens_b/notes.md`
- `research/round7/reports/faults_strips_a/faults.jsonl`
- `research/round7/reports/faults_strips_b/faults.jsonl`
- `research/round7/reports/ground_view_judge/notes.md`
- `research/round7/reports/kept_controls_judge/notes.md`
- `research/round7/reports/kit_gaps/gaps_menus.md`
- `research/round7/reports/kit_gaps/gaps_run.md`
- `research/round7/reports/plan_gaps_reader_a/gaps.jsonl`
- `research/round7/reports/plan_gaps_reader_b/notes.md`
- `research/round7/reports/typeface_judge/notes.md`
- `research/round7/reports/undrawn_inventory_a/notes.md`
- `research/round7/reports/white_hart_judge/notes.md`
- `research/round7/reports/working_picks_reader_a/notes.md`
- `research/round7/reports/working_picks_reader_b/notes.md`
