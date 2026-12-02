# Root's own check of the final kit report as of landing 13 (painter_ab's draft 17)

Written by root; clock read 5:08 PM MT, Tue Dec 1 2026. Everything here is MEASURED by root with the tool named, unless it is marked STATED with its speaker. A check of figures and paths, not of looks: no picture was opened for it. Nothing here is an approval; only Brandon approves a look. "Not judged" is added neither to the passes nor to the faults.

## Files read (paths on root's disk; bytes, sha256)

- painter_ab, draft 17, text: r6/kit/out/pab53/FINAL-KIT-REPORT-DRAFT17.md, 173,945 B, sha256 e963f1e84bf9b111cea60bc01b3edbdee6fd82825cc4379d3821ec8bdac15a60
- painter_ab, draft 17, data table: r6/kit/out/pab53/FINAL-KIT-REPORT-DRAFT17.tsv, 122,219 B, sha256 32f6dbddf95067665d92e0015927e54f733dd890353e8afdec18a32932721eb5
- painter_ab, draft 17, K path table: r6/kit/out/pab53/FINAL-KIT-REPORT-DRAFT17-K-PATHS.tsv, 20,387 B, sha256 f2bdc29d5f574be340656d939380394a7b3888fe4af18eb7fd107ec8432fa389
- painter_ab, path to done as of landing 13, text: r6/kit/out/pab53/PATH-TO-DONE-L13.md, 53,548 B, sha256 c4f0c329d33533350a1937710b17c4fc5ae6bca05ccdc4b0d3c6b61902802e12
- painter_ab, path to done as of landing 13, data: r6/kit/out/pab53/PATH-TO-DONE-L13.tsv, 48,894 B, sha256 3abc638ce1b2702a9211a96645373f7a00bbeb3ebe5767c9ff9068391301e88a
- painter_ab, draft 16, data table (for the bins that moved): r6/kit/out/pab53/FINAL-KIT-REPORT-DRAFT16.tsv, 126,615 B, sha256 517856219d40c2131ee07b352d8a8ea541467bdbb76bf607eb697cf80473f131
- parts data revision 14, as landed with landing 13: r6/kit/out/pab53/land_r13/parts/kit_parts_status.json, 375,243 B, sha256 b4ded68bebaa3e01b6044d1910375b799bcf6a8a1bbc9ac1d71e9720587885ee
- as landed: the report with root's note: r6/kit/out/root_report1/FINAL-KIT-REPORT-AS-OF-L13.md, 178,839 B, sha256 ae84d639c363a9021d4f9a799ccdfafaac14fc018da838bfc78530380a2d4cf1
- as landed: the data table with the two commit ids: r6/kit/out/root_report1/FINAL-KIT-REPORT-AS-OF-L13-DATA.tsv, 122,582 B, sha256 884a3377132afdcfa7d1b6b2d24425840e7b32d2dce0ab6e09d4299fce835152
- as landed: the path to done with root's note: r6/kit/out/root_report1/PATH-TO-DONE-AS-OF-L13.md, 55,786 B, sha256 56f132034c74a63041f6303d4fa8a5535caad7b9306bdfa77118fa8ff37c464e
- painter_cd, second-hand check of part B: r6/kit/out/pcd31/PCD31-RESULT.md, 9,486 B, sha256 f7994906513f5bb016d9b3defd1e89bb18202ece6cb671c42d1a00d79aca3fd6
- main's tree at landing 13 (22e6f41f), listed through GitHub's API: r6/kit/out/root_report1/main_tree_22e6f41f.tsv, 993,228 B, sha256 c2e78cb094ecd08e417b7994d26e1521f13163d975a95a2b7dc093ebd244a948
- main's tree at 5a73edc1, listed through GitHub's API: r6/kit/out/root_report1/main_tree_full_5a73edc1.tsv, 2,867,322 B, sha256 77e79c3659967dd5d6d61d90a4cbf0c8d64ab1489cbe2e8d2f490826c1baa847

## 1. The data table, the K path table and the path to done (tool check17.py, run 4:22 PM MT on draft 17 as painter_ab filed it)

- Redraw rows in revision 14: 170; bins {'not judged': 153, 'fault': 17}
- Revision-2 rows read: 86
- Data table part A: K01 to K31, once each, in order (31 rows).
- Data table bins: K pictures {'fault': 10, 'not judged': 15, 'passed': 6}; entries {'not judged': 120, 'fault': 15} (135 rows)
- Redraw files of revision 14 not named anywhere in the report text: 69 ['redraw/pill.dark.plain.png', 'redraw/pill.dark.riveted.png', 'redraw/pill.dark.plain_h160.png', 'redraw/pill.pale.pill.png', 'redraw/seal.star_wax.png', 'redraw/seal.star.pale.png', 'redraw/plate.lesson.frame.png', 'redraw/icon.crown.crown_t1.png', 'redraw/icon.crown.crown_t2.png', 'redraw/icon.crown.crown_t4.png', 'redraw/plate.level.plate.png', 'redraw/plate.level.plate_h145.png', 'redraw/link.chain.link.png', 'redraw/base.knight.base.png', 'redraw/pips.diamond.filled.png', 'redraw/pips.diamond.empty.png', 'redraw/node.current.node.png', 'redraw/banner.red.banner.png', 'redraw/bar.boss.twin.pin.png', 'redraw/marker.chest.plate.png', 'redraw/seal.collar.collar.png', 'redraw/pips.dot.filled.png', 'redraw/pips.dot.empty.png', 'redraw/medallion.element.medallion.png', 'redraw/mark.chevron.mark.png', 'redraw/icon.laurel_padlock.png', 'redraw/icon.coin_stack.png', 'redraw/icon.hourglass.png', 'redraw/icon.level_star.png', 'redraw/icon.hold.png', 'redraw/icon.banish.png', 'redraw/icon.skip.png', 'redraw/icon.horseshoe.png', 'redraw/icon.controller_lost.png', 'redraw/icon.portcullis.png', 'redraw/icon.skull.large.png', 'redraw/icon.single.card_pair.png', 'redraw/icon.single.winged_heart.png', 'redraw/icon.single.chest.png', 'redraw/icon.horse.black.png']
- K path table: 94 rows; every one of K01 to K31 has at least one row.
- K path table: 130 paths written; not on main at 22e6f41f: 0 []
- K path table rows with no references/ path: 6 [('K10', '-', 'none: no picture of kit 3.2'), ('K11', '-', 'none: no picture of kit 3.2'), ('K12', '-', 'none: no picture of kit 3.2'), ('K16', '-', 'none: no picture of kit 3.2'), ('K25', '-', 'none: no picture of kit 3.2'), ('K27', '-', 'none: no picture of kit 3.2')]
- K path table rows whose bin differs from the parts data row of the first path: 0 []
- Path to done: 141 rows; who owes: {'knight_builder_a (cutter)': 9, 'Project Planner': 7, 'Brandon': 124, 'UNKNOWN': 1}; kinds: {'K': 9, 'entry': 132}
- Path to done ids not found as a code in the data table: 0 []
- Not-passed codes of the data table with no path-to-done row: 19 ['K01', 'K08', 'K10', 'K11', 'K12', 'K13', 'K14', 'K15', 'K16', 'K18', 'K22', 'K23', 'K24', 'K25', 'K26', 'K27', '2.8', '2.11', '3.11']
- Passed codes that have a path-to-done row: 0 []
- STAND-IN cells filled: entries 25, K pictures 6 ['K10', 'K11', 'K12', 'K16', 'K25', 'K27']
- Landing ids written in the report text: [('2', 'dbde5eaf'), ('3', '27fe086d'), ('4', '5ed368d'), ('5', '7f90a1e'), ('6', 'c44d981'), ('7', '34871fe'), ('8', 'ed9c602'), ('9', 'f85372e'), ('10', 'c521c4b')]

Read with it: the tool prints the first 40 of the 69 names and, in section 2, the first 12 of the 99. The 19 codes that are not passed and have no path-to-done row are left out by the table's own rule: the 10 K pictures in the bin fault ("yes: shown with its fault after its tries"), the 6 K numbers with no picture of kit 3.2, and the 3 entries whose tries are spent (2.8, 2.11, 3.11). The 69 redraw files that the report text does not name by file name are reached through their entries; painter_cd's check assigns all 170 files of revision 14 to a row of part B ("170/170 assigned, 0 unowned", STATED by painter_cd, MEASURED by its tool check_part_b.py, which lands beside this file).

## 2. The K path section against the K path table; each entry against its landed pieces (tool check17b.py, run 4:24 PM MT)

- The K path section of the report (.md) against the K path table (.tsv): 94 rows against 94; rows that differ cell for cell: 0
- Redraw rows with no ledger entry written: 99 ['redraw/card.frame.default.frame.png', 'redraw/tab.selected.png', 'redraw/tab.unselected.png', 'redraw/chip.selected.png', 'redraw/chip.unselected.png', 'redraw/pill.dark.pill.png', 'redraw/pill.dark.plain.png', 'redraw/pill.pale.pill.png', 'redraw/plate.row.row.png', 'redraw/panel.crest.crest.png', 'redraw/seal.seal.png', 'redraw/seal.star_wax.png']
- Ledger entries named on redraw rows that are not a code of the data table: 0 []
- Entries with a fault piece (13): [('1.12', 'fault', [('plate.row.normal_t3.webp', 'fault')], 1), ('1.4', 'fault', [('card.frame.evolved.frame_t5.webp', 'fault'), ('card.frame.evolved.frame_t6.webp', 'fault')], 2), ('2.4', 'fault', [('button.second2.plate.png', 'fault')], 1), ('2.8', 'fault', [('header.bar.bar.png', 'fault')], 1), ('3.1', 'fault', [('button.danger.plate.png', 'fault'), ('button.danger.plate_c_t1.webp', 'fault')], 2), ('3.19', 'fault', [('field.text.field_c2.png', 'fault')], 1), ('3.3', 'fault', [('button.disabled.plate.png', 'fault')], 2), ('3.32', 'fault', [('plinth.turning_t2.webp', 'fault'), ('plinth.turning_t3.webp', 'fault')], 3), ('A1.3L', 'fault', [('card.frame.cosmetic.frame_3_t2.png', 'fault')], 1), ('A1.4L', 'fault', [('card.frame.cosmetic.frame_4_t2.png', 'fault')], 1), ('A1.5L', 'fault', [('card.frame.cosmetic.frame_5_t2.png', 'fault')], 1), ('O6', 'fault', [('ribbon.card.png', 'fault')], 1), ('T5a', 'fault', [('frame.page.corners_t2.png', 'fault'), ('frame.page.rails_t1.png', 'fault')], 2)]
- Entries whose bin is not what "any piece not judged = not judged; else fault" gives from the landed pieces (2): [('3.3', 'fault', ['fault', 'not judged'], 2), ('3.32', 'fault', ['fault', 'not judged'], 3)]
- The 15 fault entries: [('1.4', '-', 'landing 9 (f85372e); JR16 (take 6, seven lays with one mende'), ('1.12', '-', 'landing 7 (34871fe); landing 7 added: plate.row.normal_t3.we'), ('2.4', '-', 'landing 3 (27fe086d)'), ('2.8', 'yes: "take 3 stays shown with fault; cal', "landing 3 (27fe086d); landing 9 added Project Planner's four"), ('2.11', 'yes: tries spent, shown with its fault', 'not landed'), ('3.1', '-', 'landing 3 (27fe086d); landing 7 (34871fe); landing 7 added: '), ('3.3', '-', 'landing 5 (7f90a1e); landing 6 (c44d981); landing 6 added: b'), ('3.11', 'yes: tries spent, shown with its fault', 'not landed'), ('3.19', '-', 'landing 3 (27fe086d); landing 5 (7f90a1e); landing 10 took o'), ('3.32', '-', 'landing 7 (34871fe); landing 8 (ed9c602); landing 9 (f85372e'), ('A1.3L', '-', 'landing 6 (c44d981); landing 6 added: card.frame.cosmetic.fr'), ('A1.4L', '-', 'landing 6 (c44d981); landing 7: lay B2 replaced lay B on car'), ('A1.5L', '-', 'landing 6 (c44d981); landing 6 added: card.frame.cosmetic.fr'), ('T5a', '-', 'landing 7 (34871fe); landing 8: the hybrid is final as filed'), ('O6', '-', 'landing 13 (@@L13@@); landing 13 adds: ribbon.card.png (RO6 ')]

Read with it: the rule in the report makes an entry fault where its ledger state names a fault or where one of its rows in the parts data is fault. By that rule 3.3 and 3.32 are fault although each also holds a piece that is not judged; painter_cd found a third such entry, 1.12, by joining files to entries by path (its plate.row.row.png carries no ledger code in the parts data, so this tool did not see it). Each piece keeps its own bin in the parts data.

## 3. Every figure of root's note on the landed report, measured again (tool verify_note.py; output as printed)

```
H ['part', 'code', 'piece(s)', 'bin', 'tries spent, shown with its fault', 'STAND-IN (what goes to the build if not landed)', 'where it stands', 'ledger state', 'newest blind reading', 'why, with whose', 'faults named', 'longest use', 'tries (K: takes made)']
A rows 31 {'fault': 10, 'not judged': 15, 'passed': 6} | B rows 135 {'not judged': 120, 'fault': 15}
A passed ['K04', 'K05', 'K09', 'K19', 'K28', 'K31']
A fault ['K01', 'K08', 'K13', 'K14', 'K15', 'K18', 'K22', 'K23', 'K24', 'K26']
A not judged ['K02', 'K03', 'K06', 'K07', 'K10', 'K11', 'K12', 'K16', 'K17', 'K20', 'K21', 'K25', 'K27', 'K29', 'K30']
rows 16/17 166 166 | codes only in 16 [] | only in 17 []
bins moved 16->17 [(('B', 'O6'), 'not judged', 'fault')]
B where it stands starts with {'landed (8ad5862)': 9, 'landing': 102, 'not landed': 24}
A17 [('A17', 'button.iconbox.pause', 'landing 3 (27fe086d)')]
STAND-IN cells: B 25 A 6 ['K10', 'K11', 'K12', 'K16', 'K25', 'K27']
not landed rows with STAND-IN filled 24 | landed rows with STAND-IN filled ['3.32']
1.10 | not judged | landing 3 (27fe086d)
1.12 | fault | landing 7 (34871fe); landing 7 added: plate.row.normal_t3.webp fault
3.19 | fault | landing 3 (27fe086d); landing 5 (7f90a1e); landing 10 took out the old redraw/field.text.field.png (db89be94c33dc959); field_c2 stays the piece (Proje
trailing space in col 9: ['3.7', '3.9', '3.17', 'RI.8', 'RI.10', 'A7a', 'A17', 'T3'] | any other col: []
RI.25 True False | col8: no blind round row for this part (JR1b to JR14 read)
RI.26 True False | col8: no blind round row for this part (JR1b to JR14 read)
3.25 False True | col8: no blind round row for this part (JR1b to JR14 read)
3.5 False True | col8: no blind round row for this part (JR1b to JR14 read)
O5 False True | col8: no blind round row for this part (JR1b to JR14 read)
O6 False True | col8: no blind round row for this part (JR1b to JR14 read)
rows whose col 8 names JR18 or JR19: []
revision 14 (PAB-REDRAW-28, prepared for root, not landed). Revision 13 (landing 12) is kept, except: 6 new piece(s) in "redraw_parts" (bar.boss.dread, plate.boss_name, flourish.rule, ribbon.card, toggle.track.off, icon.achievement.keeper_of_the_bestiary); one picture replaced at its own path (panel.parchment.ornament.corner, 72x54 -> 216x162, R3.33 take 1 cut 2); words changed, picture unchanged: icon.element.fire. redraw rows 170 {'not judged': 153, 'fault': 17}
  plate.row.row.png not judged
  plate.row.normal_t3.webp fault
  button.disabled.plate.png fault
  button.disabled.run970_t2.webp not judged
  plinth.turning_t1.webp not judged
  plinth.turning_t2.webp fault
  plinth.turning_t3.webp fault
  button.iconbox.pause.png not judged
  field.text.field_c2.png fault
tree paths 21042
  references/kit/parts/redraw/field.text.field.png False
  references/kit/parts/redraw/field.text.field_c2.png True
  on main: references/drafts/round-7/kit/records/Rouge lite Game - Round 7 Kit JR18 Letter Reading Result.md
  on main: references/drafts/round-7/kit/records/Rouge lite Game - Round 7 Kit JR19 Join Reading Result.md
PATH-TO-DONE-L5: "401 entries" 0, "135 entries" 1
PATH-TO-DONE-L6: "401 entries" 0, "135 entries" 1
PATH-TO-DONE-L7: "401 entries" 0, "135 entries" 0
PATH-TO-DONE-L8: "401 entries" 0, "135 entries" 0
PATH-TO-DONE-L9: "401 entries" 1, "135 entries" 0
PATH-TO-DONE-L10: "401 entries" 1, "135 entries" 0
PATH-TO-DONE-L12: "401 entries" 1, "135 entries" 0
PATH-TO-DONE-L13: "401 entries" 1, "135 entries" 0
path to done rows 141 {'knight_builder_a (cutter)': 9, 'Project Planner': 7, 'Brandon': 124, 'UNKNOWN': 1} {'K': 9, 'entry': 132}
md lines 421
67 Where entries stand (MEASURED; not bins): landed 110; not landed 25.
267 Every row with a STAND-IN in the tables above (MEASURED count: 16 entry rows, 6 K rows). For the plinth the st
```

## 4. The landings and one file's history (GitHub's API, read 5:03 PM MT, Tue Dec 1 2026)

- Landing 12: ba2cdf23e3b9fd274c756ee7b531543d3407a5fb, committed 2026-12-01T23:08:18Z (4:08:18 PM MT), 55 files, parent 5ace5d57c744bf79128254ccfd38e6df0baa3021 (the looks landing of Ask 3).
- Landing 13: 22e6f41f91f18db7ca32f2760d45e3d6a4f83b32, committed 2026-12-01T23:13:10Z (4:13:10 PM MT), 26 files, parent ba2cdf23e3b9fd274c756ee7b531543d3407a5fb.
- references/kit/parts/redraw/field.text.field.png: two commits touch the path, 27fe086d93 (landing 3, 2026-12-01T14:21:55Z) and c521c4be64 (landing 10, 2026-12-01T17:54:11Z); the path is not in main's tree now.
- Main's head when this check was written: 5a73edc13380d2af41f0588efbf2eea0b12036e6 (2026-12-01T23:32:23Z, 4:32:23 PM MT; its message begins "Round 7 lead: ruling P2C-182"), read again at 5:07 PM MT.
- For each of the 130 paths of the K path table and for each of the 170 redraw files, the commit that first carried it on main: the two tables "K Paths On Main" and "Redraw Files On Main" beside this file (tools kpath_commits.py and redraw_commits.py, through GitHub's API). The tools named in this record land beside it under names that begin "Rouge lite Game - Round 7 Kit - Final Report Root Check Tool".

## 5. painter_cd's second-hand check of part B (order PCD-REDRAW-31), and what root measured again

painter_cd read root's written records only and reports what it MEASURED with its own tool; its record lands beside this file. Root measured again, in section 3 above:

- landed 111 and not landed 24 among the 135 entries (the report's line says 110 and 25); A17 is landed in its own right;
- 25 entry rows and 6 K rows with a STAND-IN cell filled (the report's line says 16 entry rows); the 25 are the 24 entries not landed and 3.32;
- entry 1.10: pill.dark.pill.png first on main with landing 1 (8ad58629), pill.dark.riveted.png with landing 3 (27fe086d); entry 1.12: plate.row.row.png with landing 1, plate.row.normal_t3.webp with landing 7 (34871fe4);
- entry 3.19: only field.text.field_c2.png (landing 5, 7f90a1eb) is on main; the earlier field.text.field.png came with landing 3 and went with landing 10, as the entry itself says;
- three entries in the bin fault that also hold a piece that is not judged: 1.12, 3.3, 3.32;
- eight cells of the data table's column "why, with whose" that end with one space: 3.7, 3.9, 3.17, RI.8, RI.10, A7a, A17, T3.

Not measured again by root, STATED by painter_cd: that 43 files have one row of part B and one K path reference, and that after stripping the eight spaces all 1,485 shared cells of the text and the data table agree.

## 6. Corrections that the landed files carry, and where

- Root's note above the report's text: points 1 to 4 (the two landings; this check; the figures and marks left as written; the column that does not show JR18 and JR19).
- Root's note above the path to done: "each of the 401 entries" is wrong and is left as written; the redraw order has 135 entries. 401 is the number of rows of the ledger table r6/kit/redraw/LEDGER.tsv (1,813,730 B, sha256 c08e096931747427ea0fa659507c95ac8b81db129b292e5f8a21af7541f4b6b1: 135 rows of the type entry, 266 of the type take). The tables as of landings 5 and 6 said 135; as of landing 7, 398; as of landing 8, 399; as of landings 9, 10, 12 and 13, 401.
- painter_ab's text is not changed anywhere, except that the two marks for the commits of landings 12 and 13 are replaced by the commit ids (8 and 11 places in the report's text, 4 and 7 in the data table, 2 and 2 in the path to done's text).

## 7. What this check did not do

- It opened no picture and judged no look. The bins are as the parts data and the ledger give them.
- It did not read the 135 entries' words against the ledger line by line; painter_cd's check compared the text with the data table, not with the ledger.
- The six K numbers with no picture of kit 3.2 (K10, K11, K12, K16, K25, K27) have no path to check.
