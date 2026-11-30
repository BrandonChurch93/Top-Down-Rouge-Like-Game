# Round 6 research: how the Round 5 pictures were reviewed and the plan was updated

The plan is in `game-plan/`. This folder holds what was written around it on Nov 29, 2026, Mountain Time, from about 1:55 PM MT, when Brandon asked for recommendations on the Round 5 pictures: Project Planner's recommendations as sent, the helpers' reports of two passes, the scripts that were run, the pictures and tables those scripts wrote, the table of caption times, and the briefs the helpers were given. It is kept for the record. A build reads `game-plan/`, not this folder. The reference chat reads section 11 of `references/SHEETS-PLAN.md` and the files it names; from this folder it uses `tools/`, `caption-times.md`, `PREVIEW-SPEC.md`, `GAPS.md` and the proofs a ruling or an entry names.

Nothing in this folder is Brandon's unless it is in quotation marks with a date. His words are whole in `PLAN.md`.

The order of the day (STATED by Project Planner):

| Time, Nov 29, 2026 | What happened | Where it is |
|---|---|---|
| About 1:55 PM MT | Brandon asked for recommendations on Round 5 | `PLAN.md` |
| About 2:05 PM MT | First pass: helpers looked at the Round 5 pictures and reported | `briefs/BRIEF-review.md`, `reports/review/` (26 reports) |
| About 3:40 PM MT | Project Planner's recommendations went to Brandon with nine boards | `ROUND5-DECISIONS.md`, `exhibits/` |
| About 3:48 PM MT | Brandon answered: "Looks great to me! Let's get to work on this" (Nov 29, 2026) | `PLAN.md` |
| About 4:10 PM MT | Second pass: helpers changed the plan files, proposed rulings and listed the pictures that go back | `briefs/BRIEF-update.md`, `briefs/PACKAGES-update.md`, `reports/update/` (37 reports) |
| About 4:45 to 4:50 PM MT | Two helpers reported on the eight names that change | `reports/names_style_judge-names.md`, `reports/names_collision_checker-names.md` |
| About 5:41 PM MT | Brandon asked that the reference chat be put back to work | `PLAN.md` |
| About 6:00 to 8:00 PM MT | Checkers went over the rulings, the scripts, the names painted on screens and the plan's words. Project Planner numbered the rulings, made section 11 and its detail files by code from the helpers' entries, and wrote the Round 6 prompt | `game-plan/LEAD-RULINGS.md`; `references/SHEETS-PLAN.md`, section 11; `references/ROUND6-*.md`; `GAPS.md`; `PREVIEW-SPEC.md`; `prompts/08-round-6-the-fixes.md` |

His answer approved the recommendations as a whole. Every size, name, test and pass line in this folder is Project Planner's or a helper's, most of them marked PROPOSAL.

## How to read the reports

- Each report is a snapshot. It describes the pictures and the plan files as they stood when it was written, and its line numbers are of that moment. Search for the heading or the words, not the line.
- A finding in a report is not an open problem today. After the first pass, Project Planner weighed the reports and wrote `ROUND5-DECISIONS.md`. After the second pass, the owning plan file was changed, or the point became a ruling in `game-plan/LEAD-RULINGS.md` (LR95 to LR221), or the picture was listed to go back in section 11 of `references/SHEETS-PLAN.md`.
- Where a report and a ruling differ, the ruling is right. LR95 to LR110 are Project Planner's. LR111 to LR221 were proposed by the helper of each area and adopted by Project Planner. Where one of LR111 to LR221 and one of LR95 to LR110 differ, the one of LR95 to LR110 is right.
- A helper first wrote each proposed ruling under a working id made of its own name and a number. Those ids were replaced with the final numbers in every file, so a report cites the final number. A few short forms were left behind; the table below gives them.
- The reports use the old names of eight things, on purpose. The second table below gives the names the plan uses now (LR110).
- `ROUND5-DECISIONS.md` is the report as sent. Its replacement names for some of the eight are not the final ones. LR110 has the final ones.
- `Decision 1` to `Decision 9` in a first-pass report are the nine picks of `briefs/BRIEF-review.md`: 1 the ninth mount, 2 the Store, 3 the main menu, 4 the screens, 5 the working names, 6 the new bodies, 7 the danger marks and harmless cues, 8 the attack strips, 9 the lords from behind.
- In a second-pass report, an entry is one instruction for one picture or strip that goes back: drawn again, edited, a moment added, or made by code (LR104). Class 1, 2 and 3 are the three kinds of strip fault of LR95: a body to draw again, a mark to lay by code, and drift that is only listed. Tests A to E are the strip checkers' five checks, under `Strip checkers` in `briefs/PACKAGES-update.md`. A gap with a number is one of the 179 plan gaps the reference chat logged in Round 5; `GAPS.md` says where each one went.
- Paths in the reports were changed to this repo's, but not all of them. `BRIEF.md` is `briefs/BRIEF-review.md`, `BRIEF6.md` is `briefs/BRIEF-update.md`, `PACKAGES.md` is `briefs/PACKAGES-update.md`, and `names.md` is the helper's file in `reports/` that ends in `-names.md`. A path that starts with `planning-workspace/` or `dk_decisions/` was a working folder that is not in the repo. A path that starts with `tdr/` or `repo/` is this repo's root. The files `entries.jsonl`, `plan.patch`, `newfiles.txt`, `rulings.md`, `gaps.jsonl`, `checked.md` and `report.md`, and the helper tools `getclean.py`, `card.py`, `gaps.py`, `setup.sh` and `mkpatch.sh`, were working files and are not in the repo. What they held is now in the plan files, the rulings, section 11 and `GAPS.md`.
- `/root` and the lead are Project Planner. A name after `/root/` is a helper's.
- In the reports, the briefs and the decisions report, words in code marks may be copied from a picture, a plan file or a web page. They are not Brandon's words.

Short forms left in a report, and what each is now (MEASURED by search, Nov 29, about 6:10 PM MT):

| Report | What it says | What it is now |
|---|---|---|
| `reports/update/menu_judge.md` | LR123, then `-2` and `-3` | LR123, LR124 and LR125 |
| `reports/update/run_screens_reviewer_a.md` | LR140, then `-2` and `-3` | LR140, LR141 and LR142 |
| `reports/update/veteran_parts_designer.md` | `LR-...-1` and `LR-...-2` | LR201 and LR202 |
| `reports/update/tougher_regulars_sweeper.md` | `LR-2`, in the row for EN88-1 | UNKNOWN which of LR198 to LR200; the helper's second proposed ruling |
| `reports/update/strip_checker_3.md`, `strip_checker_5.md` | ruling 1, ruling 2, ruling 3 | The helper's own list. By their words, LR217 and LR218 came from pack 3 and LR219 and LR220 from pack 5 |
| `caption-times-rest.md` | a ruling `pending a ruling number` | LR108, with LR97 |
| `reports/review/lords_bodies_sweeper.md` | a file `meas.txt` of the lords' numbers | A working file that is not in the repo |

The eight old names in the reports, and the names now (LR110):

| Old name | Name now |
|---|---|
| Dawnreach Terrace | Highdawn Terrace |
| Sun-Wheel | Brazen Eye-Wheel |
| Lady of the Ring | Armillary Countess |
| Gilded Hob-King | Hob Horse-Thief |
| Dusk Moth | Gorget Moth |
| Seraph of the Choir | Chime Caller |
| Colossus of the Gate | Gold-Seam Titan |
| Thurifer | Smoke-Chain Bearer |

## The reports

The first pass, in `reports/review/`. Each helper looked at one part of the Round 5 pictures and gave a verdict. None changed a plan file.

| File | What it checked |
|---|---|
| `mount_fit_judge.md` | Decision 1. The six candidates for the ninth mount (MO15-1 to MO15-6) by eye and against the plan: fit, mutations, clash with enemies, painting faults. It ranked the Thorn Beetle first |
| `mount_practice_researcher.md` | Decision 1. The same six against outside evidence: lore, likeness to other games, coat contrast on the land 7 floor. It ranked the White Hart first |
| `mount_shape_judge.md` | Decision 1. The outline of each candidate against the eight mounts already in the plan. It ranked the White Hart first |
| `store_judge.md` | Decision 2. Store layout A (UI16-1) against layout B (UI40) |
| `menu_judge.md` | Decision 3. Main menu layout A against layout B: UI33 against Round 4's UI10, with the row sizes in points |
| `menu_screens_reviewer_a.md` | Decision 4. Screens outside a run: UI32 and UI34 to UI39 |
| `menu_screens_reviewer_b.md` | Decision 4. Screens outside a run: UI41 to UI50 |
| `run_screens_reviewer_a.md` | Decision 4. Screens in a run: UI19 to UI25 |
| `run_screens_reviewer_b.md` | Decision 4. Screens in a run: UI26 to UI31 and UI51 to UI54 |
| `names_collision_checker.md` | Decision 5. The 46 working names of lands 7 and 8 against published games, books, films and marks. Not legal clearance |
| `names_style_judge.md` | Decision 5. The same names for style, fit to the body drawn, and twins inside the game |
| `glade_bodies_reviewer.md` | Decision 6. The bodies of land 7 (EN28 to EN35). Five revisions proposed |
| `terrace_bodies_reviewer.md` | Decision 6. The bodies of land 8 (EN36 to EN40): contrast against the pale floor, the elite plates' size, the gems on the floor |
| `lords_bodies_sweeper.md` | Decision 6. Phases II and III of the lords of lands 2 to 6 (EN59 to EN63), beside EN35, EN41 and EN6 |
| `bosses_bodies_sweeper.md` | Decision 6. Elites, bosses and giants (EN43, EN44 to EN58; 44 tiles and their `Game Size` plates): 27 keep, 17 draw again |
| `stronger_forms_sweeper.md` | Decision 6. The 42 stronger forms of bosses (EN64 to EN77): 27 keep, 15 draw again |
| `tougher_regulars_sweeper.md` | Decision 6. The 86 harder versions (EN78 to EN94: 70 tougher regulars, 16 veteran elites): 38 keep, 48 draw again |
| `danger_marks_measurer.md` | Decision 7. The danger marks FX8 and the harmless cues FX9 and FX10, measured for contrast in colour and grey at phone size |
| `telegraph_practice_judge.md` | Decision 7. The same marks by eye, against other games and published guidelines |
| `strips_auditor_a.md` | Decision 8. A strict check of 24 sample strips from AT2 to AT29 and AT84 to AT87: 9 passed |
| `strips_auditor_b.md` | Decision 8. A strict check of sample strips from AT30 to AT92. It proposed a by-code plate of the whole arena for lord attacks |
| `strips_pilot_judge.md` | Decision 8. Stills or moving: whether the 334 still strips show enough, and a moving preview of the four pilot strips of AT1 |
| `lord_backs_judge.md` | Decision 9. The lords from behind (LB1 to LB8) by eye and by outline overlap with their fronts |
| `lord_backs_measurer.md` | Decision 9. The 24 rear poses measured against their fronts. It found that the plan gave no height tolerance |
| `gaps_triager.md` | The 179 plan gaps the reference chat logged, on 107 sheets, sorted, with a sample of 25 checked against the plan |
| `open_items_researcher.md` | Four items left open before Round 5: one knight and many mounts, the starting weapons, the repo's name, the title lettering and app icon |

The second pass, in `reports/update/`. Each helper carried out one part of the recommendations: it changed plan files, proposed rulings, and listed the pictures that go back. The last column gives the rulings that came from the report (MEASURED by reading each ruling's subject against the report; where a report cites a number itself, that number is in the range).

| File | What it changed or listed | Rulings |
|---|---|---|
| `mount_practice_researcher.md` | Wrote the White Hart into the plan files as the ninth mount | LR111 |
| `mount_shape_judge.md` | The Hart's second take, clearance for the mount's mutations, the rider's dark edge and contact shadow on every floor, the same for pale enemies | LR112 to LR114 |
| `mount_fit_judge.md` | A new coat for the two white stags of land 2, so that they do not read as the Hart | LR115 to LR117 |
| `store_judge.md` | Store B as the Store (UI40), and the Loadout and shared prompts that follow (UI38, UI45) | LR118 to LR122 |
| `menu_judge.md` | The main menu (UI33) and three tests every screen takes | LR123 to LR125 |
| `menu_screens_reviewer_a.md` | UI32, UI34 to UI37 and UI39: 45 entries, and the measured fog test for the maps | LR126 to LR131 |
| `menu_screens_reviewer_b.md` | UI41 to UI50, with text keys added | LR132 to LR139 |
| `run_screens_reviewer_a.md` | UI19 to UI25 | LR140 to LR148 |
| `run_screens_reviewer_b.md` | UI26 to UI31 and UI51 to UI54 | LR149 to LR158 |
| `open_items_researcher.md` | The app icon UI9-4: its painted corners and the sizes it is exported at | LR159 |
| `danger_marks_measurer.md` | Mark paint, timing without colour, harmless marks, screen-edge glyphs, and by-code plates of the 16 L arena for lord attacks | LR160 to LR164 |
| `telegraph_practice_judge.md` | A new plan file, `game-plan/ENEMIES-animation.md`: who decides an attack's motion and how a clip is built | LR165 to LR169 |
| `glade_bodies_reviewer.md` | Land 7: EN30-5, EN31-3, EN33-1, EN35-2 and EN35-3 go back, EN32-3 is cleaned by code, the EN32 elite plates are corrected | LR170 to LR176 |
| `terrace_bodies_reviewer.md` | Land 8: EN38-5, EN36-4 and EN40-3 go back, the EN38 elite plates and the gem edge are made by code | LR177 to LR182 |
| `lords_bodies_sweeper.md` | Two lord pictures go back (EN62-2, EN41-3), and a check of the danger colour on the Ashen Monarch | LR183, LR184 |
| `lord_backs_measurer.md` | The 5% line for a rear body's height, with 17 of 24 drafts inside it, and the grey phone plates | LR185 to LR187 |
| `lord_backs_judge.md` | Six entries for the lord backs, and when attacks from behind reopen | LR188, LR189 |
| `bosses_bodies_sweeper.md` | The rule that a boss has its own body, sizes, and contrast on dark floors, in `ENEMIES-bosses.md` and the boss cards | LR190 to LR194 |
| `stronger_forms_sweeper.md` | 27 entries for stronger forms, and how a stronger form is told from the plain one | LR195 to LR197 |
| `tougher_regulars_sweeper.md` | A grey rule with two gates for tougher regulars, 40 recipes in `ENEMIES-rosters.md`, 40 entries | LR198 to LR200 |
| `veteran_parts_designer.md` | One added part for each of the 16 veteran elites in `ENEMIES-elites.md`, and a class cue drawn by code | LR201 to LR203 |
| `prop_sizes_writer.md` | The sizes of 47 props and cues, in one table in `BALANCE-feel.md`, section 6 | LR204 to LR209 |
| `strips_pilot_judge.md` | A strict check of the four pilot strips of AT1, and the method for the moving preview | LR210 to LR213 |
| `strips_auditor_a.md` | Strict check, pack 1: AT2 to AT4, 15 strips, 155 moments | LR214, LR215 |
| `strips_auditor_b.md` | Strict check, pack 2: AT5 to AT7, 14 strips, 153 moments | LR216 |
| `strip_checker_3.md` | Strict check, pack 3: AT8 to AT12, 22 strips, 175 moments | LR217, LR218 |
| `strip_checker_4.md` | Strict check, pack 4: AT13 to AT19, 24 strips, 175 moments | None |
| `strip_checker_5.md` | Strict check, pack 5: AT20 to AT25, 30 strips, 128 moments | LR219, LR220 |
| `strip_checker_6.md` | Strict check, pack 6: AT26 to AT31, 29 strips, 93 moments | LR221 |
| `strip_checker_7.md` | Strict check, pack 7: AT32-1 to AT41-3, 29 strips, 105 moments. It also wrote `caption-times-pack7.md` | None |
| `strip_checker_8.md` | Strict check, pack 8: AT42 to AT50, 28 strips, 104 moments | None |
| `strip_checker_9.md` | Strict check, pack 9: AT51 to AT58, 28 strips, 89 moments | None |
| `strip_checker_10.md` | Strict check, pack 10: AT59 to AT67, 29 strips, 95 moments | None |
| `strip_checker_11.md` | Strict check, pack 11: AT68 to AT77, 30 strips, 93 moments | None |
| `strip_checker_12.md` | Strict check, pack 12: AT78 to AT85, 24 strips, 144 moments | None |
| `strip_checker_13.md` | Strict check, pack 13: AT86 to AT92, 28 strips, 141 moments | None |
| `names_collision_checker.md` | A short account of the search on the eight names. It changed no plan file. The tables are in `reports/names_collision_checker-names.md` | None; LR110 is Project Planner's |

The other files of the record:

| File | What it is |
|---|---|
| `ROUND5-DECISIONS.md` | Project Planner's nine recommendations as sent to Brandon at about 3:40 PM MT. The rulings and section 11 of `references/SHEETS-PLAN.md` are right where they differ from it. Named in the opening of the Nov 29 rulings and in LR110 |
| `reports/names_collision_checker-names.md` | 28 candidate names for the eight slots, searched against games, books and marks: 9 clash, 19 clear (STATED by the helper, about 4:50 PM MT). Not legal clearance. Named in LR110 |
| `reports/names_style_judge-names.md` | The candidates for the eight slots ranked by five tests of style and fit (about 4:45 PM MT). Named in LR110 |
| `caption-times.md` | The table of times Round 6 prints under strip moments that Round 5 left untimed. MEASURED: 285 rows on 54 strips; 282 were printed as `Time not supplied` and 3 are the march keys of AT87-1. 63 rows had no time anywhere in the plan and are filled by LR108 (PROPOSAL). Made by Project Planner by code from the two tables below. Named in LR108 |
| `caption-times-pack7.md` | Working table for strips AT36-1 to AT41-3, by a strip checker. Named in LR97 |
| `caption-times-rest.md` | Working table for the other strips, by the gaps triager (4:57 PM MT). `caption-times.md` is right where they differ |
| `GAPS.md` | The 179 plan gaps the reference chat logged in Round 5, and what became of each. Made by code for Project Planner from the helpers' gap lines and his rulings. MEASURED by that code: plan changed 72, plan has it 54, picture stands 28, sent back 23, open for Brandon 2 |
| `PREVIEW-SPEC.md` | The spec of the moving preview of the four pilot strips of `AT1`, and of the six family previews after it (LR210 to LR213). Written by the strips pilot judge, edited by Project Planner. Named in section 11 of `references/SHEETS-PLAN.md` |

## The scripts

In `tools/`. Run them from the repo's root. All need Python 3 with PIL and numpy. `arena_mark_plates.py`, `enemy_edge_proof.py`, `glade_check.py`, `mark_paint.py`, `mount_proof.py` and `stronger_cue_check.py` also need OpenCV. `back_plate.py`, and `height_audit.py` through it, need scipy. `glade_check.py` and `stag_coat.py` need scikit-image. `back_plate.py`, `glade_check.py`, `mark_paint.py` and `mount_proof.py` read the clean originals through `git`, so they need the repo with its history (MEASURED from each script's imports and calls).

The pass numbers are as each script has them. Every one is a PROPOSAL of the helper that wrote it, adopted in the ruling named. The last column was found by search of `game-plan/`, `references/` and `PLAN.md` (MEASURED, Nov 29, about 6:10 PM MT).

| Script | What it measures, and its pass line | Named by |
|---|---|---|
| `mark_paint.py proof --repo . --out <folder>`; `mark_paint.py paint <footprint> <floor> --width-L <n>` | Lays each danger mark and cue on a land floor with a dark stroke 6 device px wide and a pale one 3 px inside it, at 96.4 px per L. Pass: the edge contrast at the 10th percentile is at least 3.0:1 in colour and in grey, at least 0.95 of the dark samples are paired, and nothing overflows the mark. A screen-edge glyph passes at 4.5:1 against its plate with at least 36 px showing | No plan line names it. LR160 holds the pass line and LR163 the 4.5:1 |
| `arena_mark_plates.py --repo . --out <folder>` | Draws the plates of the 16 L arena with a lord attack's marks at the card's numbers, and records each plate's layers. No pass line; it reports the rim's width and any paint outside the rim. Uses `mark_paint.py` | No plan line names it. LR164 holds the rule |
| `danger_check.py <cut-out> ...` | The share of a body's pixels within CIELAB distance 20 of the danger colours `#CD2449` and `#E63962`. Pass: at most 0.10% | `GAME-PLAN-settings.md`, section 3, the non-colour rule; LR174, LR184, LR203 |
| `lord_phase_check.py outline <A> <B>` | The outline overlap of two phases of a lord at 212 px. Pass: phase III against II at most 0.64; II or III against I at most 0.72 | `ENEMIES-lords.md`, under phases, loops, helpers and the wall; LR183 |
| `back_plate.py rounds --git-repo . --out research/round6/backs`; `back_plate.py files ...` | Makes the grey upright-phone plate of a lord's rear body beside the knight (KN1-1 at 165 by 91 px, the lord at 212 px). No pass line; the plate is for a person to read | `ENEMIES-lords.md`, back-view size check and crosswalk. LR186 describes the plates |
| `height_audit.py --data research/round6/backs/height-landmarks.csv`; `height_audit.py --probes <folder>` | A rear body's height against its front at the same projected body length. Pass: within 5.0%; otherwise `fix`. `--probes` writes eight marked sheets for reading. Uses `back_plate.py` | No plan line names it. LR185 holds the 5% line, and `ENEMIES-lords.md` cites its table |
| `mount_proof.py --repo . board --out <folder>`; `mount_proof.py --repo . check-shape <hart>` | `board`: the rider's edge contrast on nine patches of each floor, bare and with the dark edge and shadow. Pass: the 10th percentile along the contour is at least 3.0:1. `check-shape`: a new take of the Hart keeps overlap of at least 0.88 with the first, and stays at least 0.40 apart from each of the eight other mounts, at 91 and 76 px | `BALANCE-feel.md`, mounted rider edge and contact shadow; `GAME-PLAN-systems.md`, six places on every mount. LR112 and LR113 hold the rules |
| `enemy_edge_proof.py --repo . --out <folder>` | The same contour test on enemy bodies: the Dawn Archon's three phases and three pale bodies as controls. Pass: at least 3.0:1. Uses `mount_proof.py` | `BALANCE-feel.md`, enemy body edge and contact shadow. LR114 holds the rule |
| `stag_coat.py measure <cut-out> <floor> <mount cut-out>` | Recolours a white stag's coat and measures it against the floor and against the Hart. It prints numbers only. The pass lines are in LR115: contrast at least 3.0, at least 14 dE00 from the Hart's coat and 12 from the chest gold, no pixel in the danger range | LR115 |
| `fog_check.py` | Whether the fog on a map's locked lands reads as fog (UI35, UI36), with pass lines calibrated on Round 4's UI12-1. Pass, each locked region against the open land: mean saturation at most 0.45 times the open land's and at most 0.24; local contrast at most 0.78 times; edge strength at most 0.75 times. Across the locked regions together: contrast at most 0.65 times and edge strength at most 0.60 times | `SCREENS-menus.md`, which save each proof uses; LR126 |
| `glade_check.py --source . --out <folder>` | The land 7 fit checks. Pass lines: basket support at least 23 px (EN30-5); two bright groups of at least 9 px (EN31-3); dark-mask overlap at most 0.53 (EN31-1 against EN31-3), 0.58 (EN32-3 against EN33-1) and 0.65 (the EN35 phases). It also cleans EN32-3 and makes the EN32 elite plates at 1.35 L. Uses `danger_check.py` | No plan line names it. LR170 to LR175 hold the numbers |
| `terrace_plate.py plate ...`; `pair ...`; `kin ...` | Land 8: sets cut-outs on the floor at game size (`plate`, with a grey copy), and prints the overlap of two bodies (`pair`) or of a giant and its regular (`kin`). It prints numbers only. The 0.60 pass line for the Cantor is in `ENEMIES-rosters.md` | `ENEMIES-rosters.md`, 88. Choir Cantor. LR179 and LR181 hold the rules |
| `gem_edge_check.py <shot> <floor> <out.jpg>` | The gem's dark edge `#141018` against the floor round it. Pass: at least 3:1 for every gem. Starting values: scale 1.383, edge 3 px | `BALANCE.md`, section 7; LR180 |
| `tougher_check.py` | A tougher regular against its plain form and its land's floor at 53 px, in grey. Two gates, both needed. Pair: at least 34.6% of the shared pixels change lightness by more than 12.0; or, with `--added-part`, the outline differs by at least 12.0% and the two together reach 38.5%. Floor: at least 10.0% of the body clears the floor's median lightness by 18.0 or more | `ENEMIES-rosters.md`, shared roster rules and decision records; LR198, LR200 |
| `veteran_check.py <plain> <veteran>` | A veteran elite's outline against the plain elite at 130 px. Pass: the largest added piece is at least the line, and more is added than lost. The line in the script is 0.05, its usage text shows 0.22, and LR201 and `ENEMIES-elites.md` say 0.035. The ruling is right; pass `--line 0.035` | `ENEMIES-elites.md`, in the entry of each of 15 veterans; LR201 |
| `ring_count.py <cut-out>` | Counts the bands of the ground ring on EN92-1. Pass: the median count is at least 2, and at least 60% of columns count 2 or more | `ENEMIES-elites.md`, 1. Ironclad Captain; LR201 |
| `veteran_cue.py <cut-out> <floor> <out.png>` | Draws the elite rim of LR70 and outside it the veteran cue: 2 px bone-white `#F2EBDD` and 1 px dark. No pass line | No plan line names it. LR202 holds the cue and names its two plates |
| `stronger_cue_check.py` | A stronger form's named cue on aligned sprites: pixels count where the grey differs by at least 15 CIELAB lightness levels, and with `--phone` the largest patch must be at least 12 px. `--self-test` runs it on made-up shapes | `ENEMIES-bosses.md`, how a stronger form differs. LR196 holds the rule |
| `cap_height.py <picture> <x0> <y0> <x1> <y1> --device <device>` | The height of the letters in one box of a screen picture, in px and in pt. Needs scipy. The pass line is the entry's or the ruling's (11 pt at the least, LR125 and LR137) | The tests of the screen entries in `references/ROUND6-screens-*.md` |
| `outline_overlap.py <A> <B>` | How far the outlines of two figures overlap, each in its own tight box. Needs scipy. The pass line is the entry's | The tests of two body entries in `references/ROUND6-bodies.md` |
| `height_pair.py <front> <rear> --front <marks> --rear <marks>` | The height of one new rear view against its front at equal body length, from a reviewer's marks down the centre line; the measure of `height_audit.py` for a pair that is not among the 24 Round 5 records. A screen, not a gate: no pass line. Needs scipy | The tests of three back-view entries in `references/ROUND6-bodies.md` |
| `count11.py` | Counts the sheets, tiles, entries and pictures of Round 6 from `references/ROUND6-ENTRIES.json` and checks them against the two tables of section 11 of `references/SHEETS-PLAN.md` and the headings of the detail files. Exit code 0 when the three places agree. Python 3 alone | Section 11, `Round 6 in numbers`; `game-plan/README.md`, How to check it |
| `entry.py <code>` | Prints the Round 6 entries of a sheet or a tile, by its Round 6 code or by the Round 5 code it follows; `--after <code>` lists what is drawn after a tile. No pass line. Python 3 alone | Section 11, `Codes`; the head of every detail file |
| `clean_copy.py <tile>` | Writes the clean originals of one Round 5 tile out of git, 1,100 px wide unless told otherwise, with a numbered board of its moments. No pass line. Needs the repo with its history | Section 11, `Words used in this section` |
| `waits.py` | Lists the Round 5 pictures with no fault of their own that only show a body Round 6 draws again or edits (LR104), from the list and the Round 5 README. No pass line. Python 3 alone | Section 11, `Not drawn in Round 6` |

The last seven rows were written by Project Planner, who wrote those scripts on Nov 29, 2026, after the helper's page was drafted.

The check scripts of the plan itself are in `game-plan/model/`. The style and quote checks are in `research/round5/audit-scripts/`.

## The proofs

The pictures and tables the scripts wrote. They are measurements of Round 5 pictures and of marks laid by code. None is a Round 5 drawing, a build or a play test. The third column says which script made the file, from the script's own file names or from the report named. The last column is by the same search as for the scripts; `not named` means no ruling or plan line gives the file's name, and the ruling beside it holds the rule the file supports.

| File | What it shows | Made by | Cited by |
|---|---|---|---|
| `backs/EN42-1-phone-grey.png`, `backs/EN42-2-phone-grey.png` | The facing trial: Castellan Vane from behind, guard and wind-up, in grey on the land 1 floor beside the knight at phone size. The EN42-2 plate says its lane is not painted | `tools/back_plate.py rounds` | Not named. LR186 describes the two plates |
| `backs/LB1-3-phone-grey.png`, `LB2-2`, `LB3-1`, `LB4-1`, `LB5-2`, `LB6-3`, `LB7-2-take-2`, `LB8-1` (same ending) | One rear pose of each of the eight lords, in grey on its own land's floor beside the knight. The name gives the lord (1 to 8) and the phase. Each says it is a body reference, not proof of an attack's direction | `tools/back_plate.py rounds` | Not named. LR186, LR187 |
| `backs/height-landmarks.csv` | 24 rows: the points marked on each rear pose and its front, in thousandths of the body's box, with a note | `lord_backs_measurer` (STATED in its second report); by hand or by code is UNKNOWN | Not named. It is the input of `tools/height_audit.py` |
| `backs/height-results.csv` | 24 rows: each rear body's height against its front at phone size, the difference in percent, and `pass` or `fix`. MEASURED: 17 pass, 7 fix | `tools/height_audit.py` (STATED in the same report) | `ENEMIES-lords.md`, back-view size check and crosswalk; LR185 |
| `enemy_edge/enemy_edge_colour.jpg`, `enemy_edge/enemy_edge_grey.jpg` | Six bodies on their own floor, bare and with the 2 px dark edge and contact shadow: the Dawn Archon's three phases (EN41-1 to EN41-3), EN76-1 and EN91-5 on land 8, EN54-1 on land 5 | `tools/enemy_edge_proof.py` | `BALANCE-feel.md`, enemy body edge and contact shadow, names the folder. LR114 holds the rule |
| `enemy_edge/enemy_edge_measurements.csv` | 54 rows: the six bodies on nine patches each, contrast before and after | `tools/enemy_edge_proof.py` | The same |
| `glade/glade-baseline-colour.jpg`, `glade/glade-baseline-grey.jpg` | Land 7 as drawn, six crops at phone size: PR7-2, EN30-5 and EN88-5 on amber props; EN31-1, EN31-3 and EN89-3 in a tight crowd | `tools/glade_check.py` | Not named. LR170, LR171 |
| `glade/EN32-3-palette-check.jpg` | The Giant Redcap's face: as drawn, the changed pixels marked, and after the cleanup | `tools/glade_check.py` | Not named. LR174 |
| `glade/EN32-3-palette-proof.webp` | The whole EN32-3 cut-out as the script wrote it after the cleanup | `tools/glade_check.py` | Not named. LR174 |
| `glade/EN32-elite-plate-proof.jpg` | The two land 7 elites (EN32-1, EN32-2) on the floor: the old computer plate, and the corrected size at computer and phone scale | `tools/glade_check.py` | Not named. LR175 |
| `marks/LA1-color-1.jpg` to `-4.jpg`, `marks/LA1-grey-1.jpg` to `-4.jpg`, and the same eight for `LA2` and `LA8` (24 sheets) | 26 marks and cues (FX6, FX8, FX9, FX10, and two that are split) painted by code on three floors, at three stages each, with the measured contrast and `PASS` under each. Land 2 is the darkest floor and land 8 the palest | `tools/mark_paint.py proof` | Not named. LR160 to LR163 |
| `marks/contrast.csv` | 234 rows: every mark, floor and stage of the 24 sheets. MEASURED: all 234 passed. 18 rows are the two screen-edge glyphs, which pass on the 4.5:1 plate test, not the 3.0:1 edge test | `tools/mark_paint.py proof` | Not named. LR160, LR163 |
| `marks/floor-luminance.json` | The median and 10th-percentile luminance of each of the eight land floors, with the picture it was read from | `tools/mark_paint.py proof` | Not named |
| `marks/geometry-checks.json` | Sizes and gaps of seven marks as painted: mask widths, the number of pieces, the nearest clear gap, and the stripes of FX8-4 | `tools/mark_paint.py proof` | Not named. LR160 to LR162 |
| `marks/FX8-4-cutoff-grey.jpg` | The lingering patch FX8-4 on the darkest floor in grey: the last frame that hurts beside the first safe frame | `tools/mark_paint.py proof` | Not named. LR161 |
| `marks/arena/AT57-1.jpg`; `AT61-1`, `AT61-3`; `AT62-1`, `AT62-2`, `AT62-3`; `AT63-1`; `AT67-1` to `AT67-4`; `AT68-1` to `AT68-3`; `AT69-1` (15 plates) | The whole 16 L arena from above with one lord attack's marks at the card's numbers, the numbered beats and the width of an upright phone: one attack of the Pharaoh of Dust, six of the Ashen Monarch and eight of the Dawn Archon | `tools/arena_mark_plates.py` | Not named. LR164 |
| `marks/arena/arena-geometry.json` | For each of the 15 plates: its land, the number of layers and the notes printed on it | `tools/arena_mark_plates.py` | Not named. LR164 |
| `mounts/rider_edge_pale_colour.jpg`, `mounts/rider_edge_pale_grey.jpg` | The three pale mounts (White Hart, Ivory War Bear, Pale Grey Gryphon) on the three pale floors (lands 4, 5 and 8), before and after the dark edge and shadow, with the contrast of each | `tools/mount_proof.py board` | Not named. `BALANCE-feel.md` names the script; LR113 holds the rule |
| `mounts/rider_edge_all_floors.jpg` | The same three mounts with the edge and shadow on all eight floors, and which floors take the light companion line | `tools/mount_proof.py board` | Not named. LR113 |
| `mounts/rider_edge_measurements.csv` | 1,296 rows: nine mounts on eight floors, nine patches each, with the dark edge alone and with the light companion. MEASURED: the dark edge alone clears 3.0:1 on lands 4, 5 and 8; with the companion every land clears it (lowest 3.99:1) | `tools/mount_proof.py board` | Not named. LR113 |
| `plates/cue_EN92-3_LA2.png`, `plates/cue_EN94-2_LA7.png` | Two veteran elites on their land's floor, in colour and grey, with the elite rim alone and with the veteran cue outside it | `tools/veteran_cue.py` (STATED in `reports/update/veteran_parts_designer.md`) | LR202 names both |
| `gem_edge_LA8_proof.jpg` | Twelve gems cut from the land 8 scene SC8-1: as drawn above, with the 3 px dark edge below | `tools/gem_edge_check.py` (its third argument is the picture it writes) | `BALANCE.md`, section 7; LR180 |
| `en38_elite_plate_80pxL.jpg`, `en38_elite_plate_phone_96pxL.jpg`, and the `_grey` copy of each | The two land 8 elites (EN38-1, EN38-2) at 1.35 L beside a regular on the floor, at computer and phone scale | `terrace_bodies_reviewer` (STATED in its second report). `tools/terrace_plate.py plate` writes a plate and a `_grey` copy of this kind; that it wrote these four is UNKNOWN | Not named. LR181 |
| `cantor_halo_mock_phone.jpg`, `cantor_halo_mock_phone_grey.jpg` | Three hooded bodies on the land 8 floor at phone size: the Marble Acolyte, the Choir Cantor as drawn, and the Cantor with a larger, thicker halo laid by code | `terrace_bodies_reviewer` (STATED in its second report); which script is UNKNOWN | Not named. LR179 |
| `tougher_regulars_proof.jpg` | Six regulars, one each of lands 2, 3, 4, 6, 7 and 8, at 53 px on their floor: plain, the Round 5 tougher form, and the recipe laid by code, in colour and grey, with the two percentages of the test | `tougher_regulars_sweeper` (STATED in its second report); which script is UNKNOWN | Not named. LR198 |
| `ui9_4_icon_corners_and_masks.jpg` | The app icon UI9-4: the grey rounded corners painted into it, the stores' safe circles, the icon at small sizes, and the sizes to export | `open_items_researcher` (STATED in its second report); which script is UNKNOWN | `SCREENS-menus.md`, UI9-4: chosen app icon; LR159 |
| `veteran_outline_as_drawn.txt` | 16 lines: the first whole-outline measure of the 16 veterans as drawn in Round 5, against a line of 0.22. Three pass. It was replaced by the one-part test of LR201, and `tools/veteran_check.py` as kept does not print lines of this form | `veteran_parts_designer` (STATED in its second report) | Not named. LR201 replaced the measure |

## The briefs

In `briefs/`: the instructions Project Planner gave the helpers, as sent, with paths changed to this repo's. A path that starts with `planning-workspace/` was a working folder that is not in the repo. `BRIEF-review.md` is the shared brief of the first pass (about 2:05 PM MT). `BRIEF-update.md` is the shared brief of the second pass (about 4:10 PM MT), with the form of each hand-back. `PACKAGES-update.md` is each helper's own package for the second pass. They are not instructions for a build or for the reference chat. Where a ruling in `game-plan/LEAD-RULINGS.md` differs, the ruling is right.

## The exhibits

In `exhibits/`: the nine boards that went to Brandon with `ROUND5-DECISIONS.md`, which describes each. Project Planner made the White Hart board and the world map board; helpers made the other seven (STATED in that report). The headings and numbers printed on a helper's board are the helper's. A board shows Round 5 pictures as drawn, or marks laid on them by code. No ruling or plan line names a board (MEASURED by search, Nov 29, about 6:10 PM MT).

| File | What it shows |
|---|---|
| `Six-mount-options-on-the-eight-floors.jpg` | The six candidates for the ninth mount (MO15-1 to MO15-6), each at 91 px with the rider, on the floor of each of the eight lands |
| `White-Hart-beside-the-stags-already-seen.jpg` | The White Hart (MO15-1) beside the Reliquary Hart boss of land 2 (EN45-2) and the three Great Stag options of Round 3 (MO6) |
| `World-map-fog-Round-4-and-Round-5.jpg` | The world map of Round 4 (UI12-1), with locked lands grey under fog, beside Round 5's (UI35-1), with locked lands in full colour under thin mist |
| `Main-menu-rows-at-phone-size.jpg` | Round 4's main menu in layouts A and B (UI10-2, UI10-4) beside Round 5's layout B (UI33-3) with a saved run and for a new player, every picture 390 pt wide, with the measured size of each button. The caption is Project Planner's |
| `Bosses-that-copy-regulars-and-other-faults.jpg` | Four bosses beside the Round 3 regular each one repeats (EN47-3, EN45-2, EN44-3, EN50-3), and five broken details: EN50-2, EN44-1, EN53-2, EN52-3, EN43-4 |
| `Tougher-forms-pass-and-weakest-eight.jpg` | Two forms that pass as benchmarks (EN7-3, EN80-4) and the eight tougher forms that differ least from their plain form, plain beside tougher at phone size, in colour and grey |
| `Veteran-elites-all-sixteen.jpg` | All 16 veteran elites (EN92 to EN94), plain beside veteran at 130 px, each marked keep or draw again |
| `Marks-in-grey-on-the-palest-floor.jpg` | 24 marks and cues (FX6, FX8, FX9, FX10) as drawn, laid by code on the land 8 floor in grey at upright-phone width. It is not a Round 5 drawing |
| `Attack-strips-sample-faults.jpg` | Six panels of strip faults: AT49-3 cut off at the picture's top edge, AT61-3 and AT63-1, AT68-2 beside a by-code plan of the 16 L arena, AT89-2, AT82-2 and AT71-3, and AT70-2 in grey |

## What the reference chat said of Round 5

- MEASURED by the reference chat (`references/drafts/round-5/README.md`, Counts): 216 sheets, 811 tiles and 2,545 pictures, with the lords seen from behind counted apart: 8 sheets, 24 tiles, 24 pictures.
- STATED in the reference chat's closing message of Nov 29, 2026: 2,509 of the 2,545 pictures passed its review; 36 are shown with a written fault after a retake; the round left 179 plan gaps on 107 sheets. Its file `Rouge lite Game - Round 5 Working Picks and Plan Gaps.md` is not in this repo. Project Planner did not count the 2,509 or the 36 again.
- The reviews in this folder looked at those pictures again, with measurements where a line could be drawn. What they found is in the reports; what goes back is in section 11 of `references/SHEETS-PLAN.md`.

## Loose ends

Things Project Planner knows are not tidy. None stops Round 6. Each is listed so that no one takes it for settled.

- `glade/EN32-elite-plate-proof.jpg` draws the elite rim as a gold oval on the ground under `EN32-2`. That reading was withdrawn: LR175 and LR176 now take the LR70 rim round the body, as LR202 draws it by code. The proof is kept for its sizes. Its rim is not the rule.
- `tools/mark_paint.py` still labels the Briar Snags root circle `FX9-3 Briar Snags` and the attack-entry chevron `FX9-6 attack entry`. Their Round 6 codes are `FX15-1` and `FX15-2` (LR162, LR163). The paint is right; the labels are old.
- `tools/fog_check.py` has four presets with fixed land boxes (`ui12_1`, `wide_8`, `tall_8`, `keep_land`). None fits a map that is panned on a phone (LR131), so on those pictures the reviewer gives the boxes and says so (STATED by a rulings checker; LR126 says what the script masks).
- The body and camouflage figures first reported for four bosses (`EN44-1`, `EN48-1`, `EN54-1`, `EN56-2`) did not come out the same when Project Planner measured them again with `tools/body_value.py`; the floor figures did. LR192 and LR194 give both sets and what follows from each. What the first figures were measured on is UNKNOWN. Round 6 tests use the tool.
- Twenty lines in `game-plan/boss-cards/` and `game-plan/ENEMIES-bosses.md` still name a ring as `FX6-6`, `FX6-8/9` or `FX6-8 and FX6-9` where the card's words describe the other way (MEASURED by search, Nov 29, about 7:30 PM MT). LR217 holds: the card's words decide the way, and the code follows them. The strip entries of section 11 name the mark each strip takes.
- A note in Project Planner's working record says that no reviewer judged the lord rows of the Bestiary (`UI43`). What exactly was left unjudged is UNKNOWN here. The Bestiary entries of section 11 (`UI78`) do not change those rows.
- Late changes to the list by Project Planner, at about 7:45 PM MT, Nov 29, after the reviews. Eight entries marked `edit` asked for the frame's shape or framing to change (`UI67-3`, four; `UI68-3`; `UI80-3`, two; `EN105-1`); they are now `draw again`, as LR104 has it. Two sideways Armoury entries (`UI77-2`) no longer ask for a wider frame, because the frame already passes LR125, and one computer Settings entry (`UI69-1`) no longer asks an edit for a new frame shape. Four upright-phone moments that Round 5 left at 794 by 1981 had no entry (`UI45-3` moments 1 and 3, `UI46-3` moments 1 and 3); Project Planner measured them and added four entries. A checker went over the twelve at about 7:58 PM MT against the full-size clean originals and found five things, which were put right in a second commit: the two sideways Armoury entries are drawn again, because the tab rows are under the touch floor and an edit of the arrow alone cannot pass the entry's own test; the lock tip (`UI80-3`, moment 4) is drawn after the Round 6 Stable; the main menu entry keeps the words and numbers of moments 1, 2 and 4; the Title's gear was measured again (110 by 96 px, not 67 by 56); and the Settings entry no longer calls its frame a fault. In the same commit the two lord back entries that named scripts not in the repo (`iou.py`, `measure.py`) name `tools/outline_overlap.py`.
- The same checker's second message, at about 8:05 PM MT, Nov 29, found four more things, and Project Planner looked at each on the pictures before changing the list. Two crops of upright-phone moments (`UI24-3` and `UI25-3`, moment 1) cut evenly top and bottom, which would have cut the HUD; they now cut the bottom only. The seven sideways Settings entries (`UI34-4`, moments 1 to 7) asked an edit for larger controls and scrolling panes; they are drawn again. Two more cut-outs whose frame must grow (`EN43-4`, `EN52-3`) are drawn again. Project Planner then found one more of the kind: the upright Victory (`UI27-3`) was to have its four action rows laid again by code from separate pictures of the buttons, which do not exist; it is drawn again. Whether other `by code` entries ask for something code cannot do was not checked entry by entry; the prompt tells the reference chat to write such an entry down as a gap and to mail it.
- 47 screen entries test the Pause box of the HUD at the touch floor (MEASURED by search of the tests at the first Round 6 commit, Nov 29): 33 are drawn again and 14 are edits, and of the edits only two (`UI56-1`, and `UI57-3` moment 1) enlarge the box. Under LR141 a kept picture is a look reference, so the prompt says: where an edit or a `by code` entry does not name a control, its size is measured and written on the tile and is not a fault; a picture drawn again shows the Round 6 HUD and must pass on every control.
- 85 run-screen tests began `Inspect the export header for` a device size. No Round 5 picture has that exact size, so the words now say that the picture stands for that device and that px sizes scale from its own width. Some run-screen tests also ask for things only a build can show (a replay, a capture, a runtime). The prompt says those lines are for the build later and are not run in Round 6.
- The Round 5 screen pictures that have no entry were not all measured against the three tests of LR125. The prompt asks the reference chat to run those tests by code when nothing else is open and to mail the list of failures; nothing is drawn from it without an entry.
- The reports keep their own line numbers, old names and working paths, as said under `How to read the reports`.

