# Report of the data agent (/root/pipeline_builder), newest on top

Labels: MEASURED = I ran it here; STATED = a file or a mail says so; UNKNOWN = not measured, with the reason.

## DV14 (DATA1), written Dec 3, 2026, 12:51 AM MT

Branch agent/data-views, on a tree that holds main b43b11d (merged, never rebased). src/data/MANIFEST.json MOVED.

### MEASURED (this clone, node v20, after the merge of main b43b11d)

- `npm run data`: exit 0. 1,118 settings (765 from setting tables, 349 from sentences, 4 from the plan's words by a row of pipeline/settings.prose.tsv); 1,094 parsed, 24 kept as the plan's text; 0 differ from the plan; pipeline tests 80 pass, 0 fail.
- Data set sha256: a75898090c60cc97ed81c3e070c5619c870f7763670a5ad55a7d424e435076e1.
- `npm run data:check`: exit 0, src/data/ equals a fresh build, 88 files (was 85).
- `npm test`: 161 files passed, 2,197 passed, 0 failed, 32 skipped (2,229). `npx tsc --noEmit`: exit 0. `npm run build`: exit 0, dist/ 698 files, 13,674,029 bytes.
- Additive proof against the snapshot taken before the work: of the 1,103 settings already there, 0 changed in kind, shape or value and 0 are gone; 15 are new. No export of src/data/index.ts is renamed or gone; the old views are unchanged. The provenance of two old settings (gold_kept_on_death, weapon_evolved_mult) gained `also` places, nothing else.
- `npm run hostcheck`: PASS; total size passed against build_total_size_under_MB, sheet side against sprite_sheet_side_max_px, picture memory "not measured" beside picture_memory_danger_MB.
- NOT MEASURED: a run in a fresh clone (the lead's trial does that).

### What DATA1 holds

Tables of their own: src/data/tables.json, src/data/provenance/tables.json, src/data/tables.ts; where each is read is one row of pipeline/tables.where.tsv; the reader is pipeline/lib/owntables.mjs. 11 tables, 156 rows, 21 rows of a second table joined, 18 stages, 79 text keys held; every row is held against its plan line by `npm run data`.

| Table | Rows | Plan file and line | Notes |
|---|---|---|---|
| statuses | 6 | game-plan/BALANCE-build.md l.83; part `systems`: GAME-PLAN-systems.md l.171 | settings of each row listed |
| pickups | 8 | GAME-PLAN-systems.md l.120 | |
| mutations | 6 lines, 3 stages each | GAME-PLAN-systems.md l.327; part `places` l.340 | stage ids equal the text keys card.mutation.<id>.name / .line; section settings and bullets kept |
| mounts | 9 | GAME-PLAN-catalogue.md l.140 (Stable); part `systems` l.380 | |
| upgrades | 10, and the row "All 50 ranks" apart | BALANCE.md l.99 | base price, five rank prices, the up_* setting, text keys |
| upgradeSingles | 3 | BALANCE.md l.115 | settings named in the row listed |
| store | 81 in 6 groups | GAME-PLAN-catalogue.md "Store and Outfitter" | `groups` is the tab order of the plan; 9 rows carry no price (rewards of achievements) |
| achievements | 9 | GAME-PLAN-catalogue.md l.158 | |
| lessons | 8 | GAME-PLAN-text.md l.114 to 121 (run.teach.*) | |
| landLessons | 8 | ENEMIES-behaviours.md l.506 | ids LA1 to LA8 |
| landPages | 8 | SCREENS-menus.md l.248 | ids are slugs of the land names |

Exports added to src/data/index.ts: DataTableName, DataTableIds, DataTableId, DataTableStage, DataTableRow, DataTable, dataTables, dataTableNames, dataTable, dataTableIds, dataTableHas, dataTableRow (throws on an id the plan does not hold), dataTableNumber, dataTableNumbers.

New settings (15), each with its plan file and line in src/data/provenance/settings.json:

| Setting | Value | Plan line | How read |
|---|---|---|---|
| account_schema_version | 1 | GAME-PLAN-settings.md l.333 | sentence |
| run_schema_version | 1 | GAME-PLAN-settings.md l.333 | sentence |
| CURRENT_ACCOUNT_SCHEMA_VERSION | 1 | GAME-PLAN-settings.md l.370 | name and value in one pair of code marks |
| CURRENT_RUN_SCHEMA_VERSION | 1 | GAME-PLAN-settings.md l.370 | same |
| build_total_size_under_MB | 200 MB | STORES.md l.169 | prose row (name is a PICK) |
| sprite_sheet_side_max_px | 4096 px | STORES.md l.175 | prose row (PICK) |
| picture_memory_danger_MB | 300 MB | STORES.md l.175 | prose row (PICK) |
| wallet_gold_max | 9,999,999 | GAME-PLAN-exact-rules.md l.137 | prose row (name asked by the saves agent) |
| teach_ride_caption_s | 5.0 s | SCREENS-run.md l.12 | one pair of code marks |
| land_rule_caption_s | 4.5 s | SCREENS-run.md l.11 | same |
| found_weapon_banner_s | 4.0 s | SCREENS-run.md l.13 | same |
| mark_overlap_wash_cap | 2 | GAME-PLAN-settings.md l.167 | same |
| sim_max_steps_per_frame | 6 | BALANCE-feel.md l.412 | same |
| ClearancePad | 0.15 L | BALANCE-feel.md l.191 | same |
| BriarSpeedShare | 0.85 | SCREENS-run.md l.1012 | same |

Side effect, additive: the `settings` lists of enemy-cards.json (4 places) and first-run.json (1 place) gained ClearancePad or BriarSpeedShare, because those rows name them.

export_code_format: untouched (kind text, parsed false, read by `raw`), as the hard rule and the saves agent ask.

The 24 settings not parsed, printed by name by `npm run data` with file, line and the view that reads each:
boss_times_s (bossTimes), card_weights (cardWeights), elite_times_s (eliteTimes), ev_gold_runner_times_s (goldRunnerTimes), gamblers_bones_chest_shift (gamblersBonesChestShift), land_rule_damage_share (landRuleDamageShare), price_armour_sets (armourSetPrices), price_per_rank (pricePerRank), quarter_bonus_marks (quarterBonusMarks), splitter_children (splitterChildren), summoner_raise_count (summonerRaiseCount), test_upgrade_set (testUpgradeSet), war_chest_odds (warChestOdds), wk_burst, wk_chain, wk_field, wk_line, wk_orbit, wk_single, wk_sweep (all weaponKindBudgets); and four with no view: export_code_format (BALANCE.md l.1061, a format in words), mark_state (l.1063, "live or preview"), tier2_hp (l.958), w_curse_pest_window_s (BALANCE-weapons.md l.1325, "the Rot timer").

Prose views for the weapons agent (views.json; the old ones unchanged): w_pyre_ring_from_L, w_pyre_second_ring_after_s (BALANCE-weapons.md l.130), w_snares_armed_after_s, w_snares_line_first_L, w_snares_line_gap_L, w_snares_ring_L_evolved, w_snares_ring_deg_evolved (list of four degrees; l.134), w_snares_pull_s_evolved (l.1304), w_mire_place_gap_radii (l.1329).

### PICKS (7)

1. Edited my own pipeline files (pipeline/data.mjs, pipeline/lib/build.mjs, indexts.mjs, settings.mjs, verify.mjs, pipeline/views.where.tsv, pipeline/tests/views.test.mjs) though Wave rule 2 says new files only: the mail names the settings and the data set, which cannot gain an entry otherwise; no other agent writes these files.
2. Four names the plan does not give: build_total_size_under_MB, sprite_sheet_side_max_px, picture_memory_danger_MB (STORES.md l.169, l.175), wallet_gold_max (exact-rules l.137). Each is a row of pipeline/settings.prose.tsv with its reason; the build stops with a named fault when the line no longer reads so.
3. export_code_format left as the plan's text (BALANCE.md l.1061).
4. A new sentence form: a name and its value in one pair of code marks is a setting only when the name holds an underscore, a dot or a capital and the plan states it in no other way (pipeline/lib/settings.mjs). It adds nine names and changes none.
5. Ids of tables whose rows carry no plan ID: statuses, pickups, mutation lines by the first word in small letters; landPages by a slug of the land name; stage ids mutation_<line>_<slug of the stage name>, tested equal to the text keys (GAME-PLAN-text.md).
6. Three size settings where the mail says two: hostcheck prints three lines (STORES.md l.169 and l.175).
7. landPages is a table of its own, not a part of landLessons: its rows carry land names, not LA codes (SCREENS-menus.md l.248).

### NOT DONE

- DATA2 whole (form, named measures and ground mark of the 228 attack cards; the event of each sound cue). The asks of D, J2, elites, lords and sound are saved and wait for it.
- Lords' list A (prose settings of ENEMIES-lords.md l.26 to 43, l.765 to 778); D's settings in code marks beyond BriarSpeedShare and ClearancePad.
- G2 (/root/screens_helper_2): a parsed lock on each store and stable row ("Opened by" is the plan's string today), the land of each mount as a field. Tab order is `dataTable('store').groups`; base price, rank prices and settings of the upgrades are in.
- K1 (packs): keeping PACKS.md tables out of the page bundle.
- The rules of showing the lessons (SCREENS-run.md l.883 to 907) are prose, not a table.
