# CONTROLS-98 | page19_patch.py on the made-up tree

Run by run_controls.py on fixture/ (made-up pictures, made-up data6.js, made-up TREE, made-up tables), outputs under /dev/shm/pab98/, removed after. Clock of the run: 12:47 to 12:48 AM MT, Thu Dec 3 2026. MEASURED: what the tool did, as run_controls.py printed it. A control here proves the check fires on its plant; it proves nothing about the real table.

| control | planted | what the tool did |
|---|---|---|
| GOOD | good table: one row each of show (FX1/1, root_line yes), beside (FX1/2), lines (FX2/extra/FX2_m1x, two lines), none (KX1/W1, a tell-key tile), plus 64 none filler rows; done 22, left 45 | exit 0, output written, as expected; OK: wrote /dev/shm/pab98/GOOD (2 files to add, 15 page files after the build) |
| C01-header-alone | table of the header alone | exit 0, output written, as expected; OK: wrote /dev/shm/pab98/C01-header-alone (0 files to add, 13 page files after the build) |
| C01-byte-for-byte | the C01 data6.js against the input, byte compare | EQUAL: input and output SHA-256 both 4d4ff42a1fc6eec48ac4186a4dfe60efc55837e8ea8e471b1a85364a7a13d363 |
| C02a-slot-none | slot KX1/W9, a moment that does not exist | exit 1, output none, as expected; FAULT: table line 5 (path_row '4'): check slot: 'KX1/W9' names 0 moments or items, not exactly one |
| C02b-slot-two-items | slot FX2/extra/DUP, a code two extra items share | exit 1, output none, as expected; FAULT: table line 4 (path_row '3'): check slot: 'FX2/extra/DUP' names 2 moments or items, not exactly one |
| C03a-now-image | now_image of another tile | exit 1, output none, as expected; FAULT: table line 5 (path_row '4'): check now_image: table 'assets6/shown/FX3_m1_t1.png', data file 'assets6/tell/KX1_W1.png' |
| C03b-now-sha | now_sha256 of 64 zeros | exit 1, output none, as expected; FAULT: table line 5 (path_row '4'): check now_sha256: table 0000000000000000000000000000000000000000000000000000000000000000, TREE 4e13fe15d0a61960462bfae178435ee17f52547eeae5abe1a3e3b93f17375f15 |
| C04a-new-src-missing | new_src r6/new/NOPE.png, no such file | exit 1, output none, as expected; FAULT: table line 2 (path_row '1'): check new_src: r6/new/NOPE.png does not exist |
| C04b-new-src-bytes | new_bytes 1 | exit 1, output none, as expected; FAULT: table line 2 (path_row '1'): check new_src: file 46 B a284e1231e5ad65009aa7f5bf9ebeafc5cb4a8b1db18d85f4c2883ee41842647, table 1 B a284e1231e5ad65009aa7f5bf9ebeafc5cb4a8b1db18d85f4c2883ee41842647 |
| C04c-new-src-sha | new_sha256 of 64 f | exit 1, output none, as expected; FAULT: table line 2 (path_row '1'): check new_src: file 46 B a284e1231e5ad65009aa7f5bf9ebeafc5cb4a8b1db18d85f4c2883ee41842647, table 46 B ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff |
| C05a-dest-in-tree | new_dest assets6/shown/CLASH.png, in TREE with other bytes | exit 1, output none, as expected; FAULT: table line 3 (path_row '2'): check new_dest: assets6/shown/CLASH.png is in TREE with other bytes |
| C05b-dest-two-rows | two rows with new_dest assets6/shown/FX1_m1_t2.png and other bytes | exit 1, output none, as expected; FAULT: table line 3 (path_row '2'): check new_dest: assets6/shown/FX1_m1_t2.png is also on table line 2 (path_row '1') with other bytes |
| C05c-dest-equal-bytes-OK | new_dest assets6/shown/SAME.png, in TREE with equal bytes (allowed) | exit 0, output written, as expected; OK: wrote /dev/shm/pab98/C05c-dest-equal-bytes-OK (1 files to add, 14 page files after the build) |
| C05d-two-rows-equal-bytes-OK | two rows with one new_dest and equal bytes (allowed, one file added) | exit 0, output written, as expected; OK: wrote /dev/shm/pab98/C05d-two-rows-equal-bytes-OK (1 files to add, 14 page files after the build) |
| C06-file-total | good table on a made-up TREE of 4,999 files, so 5,001 after the build | exit 1, output none, as expected; FAULT: check file total: 5001 files after the build, over 5000 |
| C07-bin | bin written not-judged | exit 1, output none, as expected; FAULT: table line 4 (path_row '3') line 1: check bin: 'not-judged' is not one of passed, fault, not judged |
| C08-tab-in-cell | a tab inside the note cell | exit 1, output none, as expected; FAULT: table line 5: check no tab in a cell: 20 cells, not 19 |
| C09-show-twice | a second show row on slot FX1/1 | exit 1, output none, as expected; FAULT: table line 6 (path_row '5'): check show twice: slot FX1/1 has show also on table line 2 (path_row '1') |
| C10-counts-66 | one done row set to not counted: 21 + 45 = 66 | exit 1, output none, as expected; FAULT: check counts: done 21 + left 45 = 66, not 67 (rows: 1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67) |
| C11-root-line-missing | root_line yes on path_row 2, no line in root's file | exit 1, output none, as expected; FAULT: check root_line: rows with root_line yes and no line in root's file: path_row 2 |
| C13-action-word | action keep | exit 1, output none, as expected; FAULT: table line 5 (path_row '4'): action 'keep' is not show, beside, lines or none |
| C14-root-line-stray | root's file holds a line for path_row 2, whose root_line is no | exit 1, output none, as expected; FAULT: root lines: a line for a row without root_line yes: path_row 2 |
| C15b-out-exists-GOOD | output folder that already exists (GOOD) | exit 1, nothing written; FAULT: output folder exists: /dev/shm/pab98/GOOD |
| C12-untouched-tile | tile FX3, not named by the table, changed inside the run (the tool copy step patched by run_controls.py; no table can reach this check) | exit 1, output none, as expected; FAULT: check untouched tiles: tile FX3 changed |

One more run, not a control of the table: a table of the header alone on build 18's real data6.js and TREE-18.tsv (no real table opened) gave data6.js back byte for byte (cmp equal) and a page file total of 3127. Output removed.

The fixture is made by make_fixture.py (it stops if fixture/ exists; the file ROOT-LINES-FX-STRAY.tsv was added to the fixture by hand in mode x after the first build, with the same bytes make_fixture.py now writes).

Root's working picks; not Brandon's rule, not an approval.
