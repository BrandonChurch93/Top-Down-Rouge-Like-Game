# RUN-98 | how root runs page19_patch.py, and what of PLAN-FORMAT-19 it could not build as written

Written by painter_ab for PAB98, with the five points of PAB99 (12:48 AM MT), Thu Dec 3 2026. Root's working picks; not Brandon's rule, not an approval.

## The command line for root

Run from /home/user/workspace. Put your own paths for the table, the two optional files and a new output folder (the tool stops if that folder exists):

    python3 -B r6/marks/out/pab98/page19_patch.py \
      --data r6/marks/out/root_page19/build18/data6.js \
      --tree r6/marks/out/root_page19/build18/TREE-18.tsv \
      --table <path of PAGE-PLAN-24.tsv> \
      --root-lines <path of your lines file> \
      --items <path of your items file> \
      --updated '<the text for updated>' \
      --out <new output folder> \
      --base /home/user/workspace

--root-lines and --items are optional; leave either out if you have none. --base is the folder new_src paths are read from (default /home/user/workspace). Exit 0 and a line starting OK: the folder holds data6.js, ADD-19.tsv, CHANGES-19.md and CHECK-19.json. Exit 1 and a line starting FAULT: on stderr naming the table or items line (and the path_row); no output folder is made.

The proof by identity (PAB99 point 2): the same command with a table of the header alone, without --root-lines and --items, and --updated 'Nov 30, 2026, 7:33 PM MT' gives data6.js back byte for byte. MEASURED by me on build 18's real data6.js and TREE-18.tsv with a header-only table of my own: cmp equal, page total 3127.

Every check runs before the output folder is made. Then the folder is made with os.mkdir and each of the four files is opened in mode x. Standard library only (argparse, copy, hashlib, json, os, sys). It copies no picture, deletes nothing, calls no network, and reads only its inputs and the new_src files it hashes. It writes data6.js with json.dumps(obj, ensure_ascii=False) and default separators, between window.RR6_DATA= and ;\n, and stops first if the input does not come back byte for byte that way.

## Built as PAB99 says

1. Kinds: a fault line gets kind fault; a passed or not judged line and the closing sentence get kind label.
2. Counts are written only when the table has at least one row, and then done + left must be 67. The legend pair ["Not judged", text] is added last, only when at least one line is gained and the legend has no entry named Not judged.
3. An empty new_dest on a show or beside row (or an item) stops the run with the row named.
4. A table line whose cell count is not 19 stops the run with its line number (an items line: not 9).
5. Root's items file (header slot, code, new_src, new_bytes, new_sha256, new_dest, new_name, stamp, caption). Each item is appended to its slot's tile after the table's items, keys in the order image, name, code, stamp, captionExtra (only if caption is not empty), comparisonOnly true. The checks of a beside row apply: the slot names exactly one moment or item; new_src is under r6/, exists, and has those bytes and SHA-256; new_dest is assets6/shown/ plus the file name of new_src, and clashes with nothing in TREE or in the table or items unless the bytes are equal; the page total stays at or under 5,000. Its files go into ADD-19.tsv, and its changes into CHANGES-19.md. A tile named only in this file counts as named. Every cell but caption must be filled.

## Points still open (root's call)

1. Which rows are List B. Scope is not a column of the table, and the path file is not an input. Built: rows whose counts is done or left are taken as List B, and done + left must be 67. The tool cannot check that these are the path file's 67 List B rows.
2. The files key of the data file (3127 in build 18) is left as it is, because "nothing else in the data file changes". The page total after the build is in CHECK-19.json (page_files_after_build) and in CHANGES-19.md. MEASURED: app.js has no line holding the word files.
3. A stamp on a lines row. Rule 3 says a LINES slot's stamp may change; column 14 says empty for rows other than show and beside. Built: a lines row with a stamp sets the slot's stamp to column 14; a none row with a stamp stops the run.
4. show or beside on a slot of the form tile/extra/code stops the run, because the landing rules speak of a moment's image and stamp only. lines and none may name an extra item; its image is the now_image that is checked.
5. Root's lines: the text is taken as one line in the table's four-part form (bin | scope | words | source). It lands after the row's own lines and before the closing sentence. One line per row. A path_row given twice, or a line for a row whose root_line is no, stops the run.
6. Checks beyond the order's list (each stops and names the row): path_row is a number and unique; root_line is yes or no; counts is done, left or not counted; a line has exactly four non-empty parts; a beside row's lines are all not judged (rule 2); a none row has no lines; a lines row has a line or a stamp; show and beside rows have every new_ cell, new_name and stamp; lines and none rows have the new_ cells empty; nothing outside updated, legend, groundMarks.stills["6"] and the named tiles changes; no byte-order mark and no carriage return in the inputs.
7. Not checked by code: the plain-words rule for columns 13 to 15, new_form, queue_row, note and sources.
8. No table can reach the check that untouched tiles stay equal, because the tool never touches such a tile. Its control (C12) plants the change inside the run.
9. TREE-18.tsv lists data6.js. The new data6.js takes its place, so the total is 3,127 plus the new names in ADD-19.tsv. ADD-19.tsv lists pictures only.
10. If the disk fails during the four writes, a part-written output folder can be left. The tool never writes into a folder that already existed.

## Files

page19_patch.py (the tool), make_fixture.py and make_fixture99.py (they build fixture/), run_controls.py (the controls), fixture/ (the made-up tree), CONTROLS-98.md, RUN-98.md. The drafts from before PAB99 are kept as *_NOT-PROVED-before-PAB99.*.

Root's working picks; not Brandon's rule, not an approval.
