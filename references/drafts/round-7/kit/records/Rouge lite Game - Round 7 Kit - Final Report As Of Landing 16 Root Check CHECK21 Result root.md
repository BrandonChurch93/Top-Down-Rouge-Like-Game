# CHECK21: root's own check of the report set that lands (draft 21 with root's nine changed places)

Run by root at 7:38:46 PM MT, Tue Dec 1 2026 (clock read after the checks) with r6/kit/out/root_r17/check21.py --write. Checks 28, failed 0. Self-test, run first in the same call: 32 of 32 made-up faults caught, each by the check meant for it; the unplanted copies pass all 28 checks.

Files read (bytes, sha256):
- rmd: r6/kit/out/root_r17/final/FINAL-KIT-REPORT-DRAFT21R.md, 274799 B, 43b65a8d782f0c43e20aa791a8143383553fe037102fa172f3e93ebb5c8227d0
- rtsv: r6/kit/out/pab53/FINAL-KIT-REPORT-DRAFT21.tsv, 193044 B, 54e2fa5f068a781cbeb49d19bb2781a9b0d4e99823b38c225b993b08b26466fd
- ktsv: r6/kit/out/pab53/FINAL-KIT-REPORT-DRAFT21-K-PATHS.tsv, 44393 B, 4b3d0720a83f4685d3f50365dc44ebda308d0331fd2b3f5222424b214feae503
- pmd: r6/kit/out/root_r17/final/PATH-TO-DONE-L16E.md, 79140 B, 6a259786de6a2ce367d4b167c1806b77717fb4881bdf594ab502d9ebb6ea5b04
- ptsv: r6/kit/out/root_r17/final/PATH-TO-DONE-L16E.tsv, 73797 B, c60649c0bbada579f90219613aeb21a36300b39b81170cf1084d54d0a7a0f1ed
- cards: r6/kit/out/pcd38/PCD38-CARDS-BY-ENTRY.tsv, 48047 B, c01f1c4e00d92dd851618be37df26ad07ddd96406ea20bfd0ce7879c3a11cffe
- rmd21: r6/kit/out/pab53/FINAL-KIT-REPORT-DRAFT21.md, 273860 B, 7fe63ee3347c5489fa6536e77235b60b7814984291e0b957b3a50b9c409c8af0
- pmd21: r6/kit/out/pab53/PATH-TO-DONE-L16D.md, 78591 B, e17f870a516c9b2970ef5d10af24828ac507711c7e29bcb7af9b46d4fae61cf2
- ptsv21: r6/kit/out/pab53/PATH-TO-DONE-L16D.tsv, 73797 B, 1d25a8207fc60cf817bde8474d9eb798e04085f2e68c32b7eb8c5bdb31de98c7
- ledmd: r6/kit/out/pab53/land_r17/LEDGER-P15.md, 1569157 B, c0c388b465fa0700cd899b62b8da2fdf4c6aa20b396b6c903294e6b3d9c016c1
- ledtsv: r6/kit/out/pab53/land_r17/LEDGER-P15.tsv, 1910233 B, 9f75c4a97eb4b558850f63084e3e6bd1c3d5d49704915da027477ee43783ae18

## The checks

- ok  A1 no "@@" in the five files: [0, 0, 0, 0, 0]
- ok  A2 no carriage return and no NUL in the five files
- ok  A3 no escaped mark-up in the five files
- ok  B1 report data: 167 rows, cells per row [14], column 14 is "cards read blind (pass 15)"
- ok  B2 part A: 31 rows, {'fault': 10, 'not judged': 15, 'passed': 6}
- ok  B3 part B: 136 rows, 136 codes, {'not judged': 121, 'fault': 15}
- ok  B4 part A is K01 to K31 in order; passed, fault and not judged are the named pictures
- ok  C1 cards column of part B against the table: cells that differ 0 []; entries of the table that are no part B code 0 []; codes with cards 72, with "-" 64
- ok  C2 cards column of part A is "-" on all 31 rows
- ok  D1 part B of the .md (lines 75 to 210): 136 rows against 136 in the data; rows that differ 0 []
- ok  E1 part A of the .md: 31 rows against 31 in the data; rows that differ 0 []
- ok  F1 K path rows of the .md (lines 321 to 414): 94 against 94 in the K paths table; rows that differ 0 []
- ok  F2 K paths table sha256 is draft 20's and draft 21's (4b3d0720a83f...)
- ok  G0 path data heading is the nine named columns, last "STAND-IN (draft 21)"; cells per row [9]
- ok  G1 path: 142 rows; who owes {'knight_builder_a (cutter)': 9, 'Project Planner': 7, 'Brandon': 126}; labels {'STATED': 104, 'MEASURED': 38}; kinds {'K': 9, 'entry': 133}
- ok  H1 path .md against its data: 3 sections, 142 rows; what differs 0 []
- ok  I1 path reasons that begin "newest blind reading:": 47; not equal to the whole report cell 0 []
- ok  J1 path STAND-IN cells that differ from draft 21's report cells: 0 of 142 []
- ok  K1 the path's K rows are the nine that owe a cutter measure; piece cell equals the report's, the reason holds the report's "why" cell whole, nothing cut: what differs 0 []
- ok  L1 path ids: each once and each a report code; part B codes with no row ['2.8', '2.11', '3.11'] (each a fault whose tries are spent: True); K with no row 22 (6 passed, 10 fault, 6 with no picture)
- ok  M1 the path names the report data's sha256 once and it is the file's
- ok  M2 the ledger pins in the report and in the path are those of the pass 15 copies that land
- ok  N1 report .md against draft 21: 435 lines against 435; lines that differ [3, 9, 418] (wanted 3, 9, 418)
- ok  N2 path .md against L16D: 171 lines against 171; lines that differ [1, 3, 17, 31, 43] (wanted 1, 3, 17, 31, 43)
- ok  N3 path data against L16D: cells that differ [(0, 8)] (wanted the heading's ninth cell only)
- ok  O1 the part A counts line says the table's counts
- ok  O2 the part B counts line says the table's counts and the 3 whose tries are spent
- ok  O3 the path's counts line says the table's counts

## The self-test (one made-up fault planted in a copy at a time)

- caught A1: an "@@" mark left in the report -> checks that failed: A1, N1
- caught A2: a carriage return in the path -> checks that failed: A2, N2
- caught A3: escaped mark-up in the path -> checks that failed: A3, N2
- caught B1: a row of the data one cell short -> checks that failed: B1
- caught B4: K04 and K01 change bins (the counts stay) -> checks that failed: B4, E1, M1
- caught B2: K04 written as fault in the data -> checks that failed: B2, B4, E1, M1, O1
- caught B3: entry 1.1 written as passed -> checks that failed: B3, D1, M1, O2
- caught C1: one card dropped from the cards cell of 1.2 -> checks that failed: C1, D1, M1
- caught C1: a card given to an entry that has none (2.7) -> checks that failed: C1, D1, M1
- caught C2: a card written on a part A row -> checks that failed: C2, M1
- caught D1: a word changed in one part B row of the .md (line 100) -> checks that failed: D1, N1
- caught D1: a "shows" turned to "clear" in the data only (1.2, reading cell) -> checks that failed: D1, I1, M1
- caught E1: a bin changed in one part A row of the .md -> checks that failed: E1, N1
- caught F1: the end of one K path row cut off in the .md (line 330) -> checks that failed: F1, N1
- caught F2: one letter changed in the K paths table -> checks that failed: F1, F2
- caught G1: one row of the path given to Project Planner -> checks that failed: G1, H1, N3, O3
- caught G0: the old heading "STAND-IN (draft 20)" in the path data -> checks that failed: G0, H1, N3
- caught H1: a word changed in one path row of the .md (last row) -> checks that failed: H1, N2
- caught H1: a section heading with the wrong count -> checks that failed: H1, N2
- caught I1: a path reason cut to 160 characters (1.1) -> checks that failed: H1, I1, N3
- caught J1: a STAND-IN cell of the path changed (2.7) -> checks that failed: H1, J1, N3
- caught K1: a K piece cell cut to 80 characters (K02) -> checks that failed: H1, K1, N3
- caught K1: a K reason cut with " ... " (K06) -> checks that failed: H1, K1, N3
- caught L1: an id that is no report code (T9 written T99) -> checks that failed: H1, J1, L1, N3
- caught M1: a wrong sha256 for the report data in the path -> checks that failed: M1, N2
- caught M2: a wrong ledger sha256 in the report -> checks that failed: M2
- caught N1: a tenth changed line in the report (line 240) -> checks that failed: N1
- caught N2: a sixth changed line in the path .md (line 7) -> checks that failed: N2
- caught N3: a second changed cell in the path data (label of T9) -> checks that failed: G1, H1, N3, O3
- caught O1: a wrong count in the part A counts line -> checks that failed: N1, O1
- caught O2: a wrong count in the part B counts line -> checks that failed: N1, O2
- caught O3: a wrong count in the path's counts line -> checks that failed: N2, O3
