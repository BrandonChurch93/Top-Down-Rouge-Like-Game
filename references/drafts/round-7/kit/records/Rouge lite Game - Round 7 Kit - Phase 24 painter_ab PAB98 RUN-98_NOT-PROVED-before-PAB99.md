# RUN-98 | how root runs page19_patch.py, and what of PLAN-FORMAT-19 it could not build as written

Written by painter_ab for PAB98, Thu Dec 3 2026. Root's working picks; not Brandon's rule, not an approval.

## The command line for root

Run from /home/user/workspace. Put your own paths for the table, your lines file and a new output folder (the tool stops if that folder exists):

    python3 -B r6/marks/out/pab98/page19_patch.py \
      --data r6/marks/out/root_page19/build18/data6.js \
      --tree r6/marks/out/root_page19/build18/TREE-18.tsv \
      --table <path of PAGE-PLAN-24.tsv> \
      --root-lines <path of your lines file> \
      --updated '<the text for updated>' \
      --out <new output folder> \
      --base /home/user/workspace

--base is the folder new_src paths are read from (default /home/user/workspace, so it may be left out). Exit 0 and a line starting OK: the folder holds data6.js, ADD-19.tsv, CHANGES-19.md and CHECK-19.json. Exit 1 and a line starting FAULT: on stderr naming the table line and path_row; no output folder is made.

Every check runs before the output folder is made. Then the folder is made with os.mkdir and each of the four files opened in mode x. Standard library only (argparse, copy, hashlib, json, os, sys). It copies no picture, deletes nothing, calls no network, and reads only its inputs and the new_src files it hashes. It writes data6.js with json.dumps(obj, ensure_ascii=False), default separators, between window.RR6_DATA= and ;\n, and first stops if the input does not come back byte for byte that way.

## Points of the format not built as written (open points; root's call)

1. Header alone against updated, legend and counts. The check says a table of the header alone gives the data file back byte for byte. The landing rules also set updated, add the legend entry and set groundMarks.stills["6"], and a table with no rows has done + left = 0, not 67. Built: with no data rows the tool changes nothing (no updated, no legend, no counts, no 67 test) and returns the data file byte for byte. With one row or more, all rules and the 67 test apply.
2. The kind of a gained line is not in the format. Built: a fault line gets kind fault (a class build 18 already uses); a passed line, a not judged line and the closing sentence get kind label. app.js prints the kind as the paragraph class. Say if you want other kinds (for example a new not-judged class, which style.css would need).
3. Which rows are List B. The format counts only rows of scope List B, but scope is not a column of the table and the path file is not an input. Built: rows whose counts is done or left are taken as the List B rows, and done + left must be 67. The tool cannot check that these are the same 67 rows as the path file's List B.
4. new_dest empty. The format says to leave new_dest empty where TREE has the name with other bytes, and root names it. A row cannot land without a name. Built: a show or beside row with new_dest empty stops the run (FAULT ... new_dest empty (root names it)). new_dest must be exactly assets6/shown/ and the file name of new_src. A name already in TREE with equal bytes, or on two rows with equal bytes, is allowed and added once (or not at all if TREE has it).
5. The files key of the data file (3127 in build 18) is left as it is, because "nothing else in the data file changes". The page's file total after the build is in CHECK-19.json (page_files_after_build) and in CHANGES-19.md. MEASURED: app.js has no line holding the word files, so the page does not seem to print it. If it must match the new total, that is a rule the format does not give.
6. A stamp on a lines row. Rule 3 says a LINES slot's stamp may change, while column 14 says empty for rows other than show and beside. Built: a lines row with a stamp sets the slot's stamp to column 14; a none row with a stamp stops.
7. show or beside on a slot of the form tile/extra/code stops the run: the landing rules speak of a moment's image and stamp only. lines and none may name an extra item; its image is the now_image checked.
8. Root's lines. The format gives path_row, a tab, the text, but not the text's form. Built: the text is one line in the table's four-part form (bin | scope | words | source), landed like the table's lines, after the row's own lines and before the closing sentence. One line per row; a path_row twice in the file, or a line for a row whose root_line is no, stops the run. An empty file is accepted.
9. Checks added beyond point 2 of the order (each stops and names the row): path_row a number and unique; root_line yes or no; counts done, left or not counted; a line has exactly four non-empty parts; a beside row's lines are all in the bin not judged (rule 2); a none row has no lines; a lines row has a line or a stamp; show and beside rows have new_src, new_bytes, new_sha256, new_dest, new_name and stamp; new_src is a relative path under r6/ with no ..; lines and none rows have the new_ cells empty; nothing outside updated, legend, groundMarks.stills["6"] and the named tiles changes; the input has no byte-order mark and no carriage return.
10. "No tab in a cell" is checked as 19 cells on every line, so a tab anywhere shows as a wrong cell count. A line break inside a cell cannot be told from a new row; it shows as a wrong cell count or a bad row.
11. Not checked by code: the plain-words rule for columns 13 to 15 (no order codes, helper names, ids standing alone or paths), new_form, queue_row, note and sources. Those are for a reader.
12. The check that every tile the table does not name is equal before and after cannot be reached by a planted table, since the tool never touches such a tile. Its control (C12) plants the change inside the run instead (run_controls.py). See CONTROLS-98.md.
13. TREE-18.tsv lists data6.js itself. The new data6.js takes its place, so the file total is 3,127 plus the new names in ADD-19.tsv. ADD-19.tsv lists pictures only; data6.js is not in it.
14. If the disk fails during the four writes, a part-written output folder can be left; the tool never writes into a folder that existed.

## Files

page19_patch.py (the tool), make_fixture.py (builds fixture/), run_controls.py (the controls, outputs in /dev/shm/pab98/), fixture/ (made-up tree), CONTROLS-98.md, RUN-98.md.

Root's working picks; not Brandon's rule, not an approval.
