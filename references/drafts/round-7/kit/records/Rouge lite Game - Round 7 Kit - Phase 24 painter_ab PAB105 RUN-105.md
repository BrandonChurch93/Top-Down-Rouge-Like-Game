# RUN-105 | page_patch6.py: how to run it and every rule it checks

Written by painter_ab, Thu Dec 3 2026. This file stands alone. It covers PLAN-FORMAT-19.md as amended by PAB99 to PAB105. Below, N is the build being made (--build N) and P is the build before it (N - 1): the tool reads build P's data file and tree and makes build N. Root's working picks; not Brandon's rule, not an approval.

## Command line

Run it from /home/user/workspace:

    python3 -B r6/marks/out/pab105/page_patch6.py \
      --build <N> \
      --data <build P's data6.js> \
      --tree <build P's TREE file> \
      --table <path of PAGE-PLAN-24.tsv> \
      --root-lines <path of your lines file> \
      --pick-lines <path of your pick lines file> \
      --replace-lines <path of your replace lines file> \
      --items <path of your items file> \
      --plain-words <path of the plain words file> \
      --updated '<the text for updated>' \
      --out <new output folder> \
      --base /home/user/workspace

--build, --data, --tree, --table, --updated and --out are required. --root-lines, --pick-lines, --replace-lines, --items and --plain-words are optional; leave out any you do not have. A table with a show row needs --pick-lines. --base is the folder new_src paths are read from (default /home/user/workspace).

Exit 0 prints a line starting OK:, and the new folder holds data6.js, ADD-N.tsv, CHANGES-N.md and CHECK-N.json (for --build 20: ADD-20.tsv, CHANGES-20.md, CHECK-20.json). Exit 1 prints a line starting FAULT: on stderr. It names the table line and path_row, or the line of the lines, pick lines, replace lines, items or plain words file, and "Nothing was written." No output folder is made.

Proof by identity: a table of the header alone, no --root-lines, --pick-lines, --replace-lines or --items, and the data file's own updated text give data6.js back byte for byte. MEASURED on build 18's real data6.js and TREE-18.tsv with my own header-only table, --build 19 and --updated 'Nov 30, 2026, 7:33 PM MT': cmp equal, files 3127 -> 3127, both without a plain words list and with my made-up one (4 entries, 1 text read, nothing found). On the same real files, without the list, all four outputs equal those of page19_patch5.py byte for byte but for the tool name in CHECK-19.json.

## How it works

The tool uses the standard library only (argparse, copy, hashlib, json, os, re, sys). It makes no network call, copies no picture and deletes nothing. It reads only its inputs and the new_src files it hashes. Every check below runs before anything is written. Only then is the output folder made with os.mkdir and the four files opened in mode x. If the disk fails during those four writes, a part-written folder can be left, but the tool never writes into a folder that already existed.

## Inputs and their form

0. Build (PAB105 point 1): --build is required and is a whole number written in digits with no leading zero, 2 or more. Left out, not a whole number (such as x, 19.5, 019 or 0), or 1, the run stops with "check build". The three records are named ADD-N.tsv, CHANGES-N.md and CHECK-N.json. Every message, check name and record that page19_patch5.py gave as build 19 now says N, and as build 18 now says P. The 19 columns of the table are not a build number and stay 19.
1. Output folder: the run stops if it exists.
2. Data file: window.RR6_DATA= + JSON + ;\n. The run stops unless json.dumps(obj, ensure_ascii=False) with default separators gives the file back byte for byte. Tile ids must be unique across tiles and tellKeys.tiles.
3. TREE: header path, bytes, sha256. Each row has 3 cells, integer bytes and a 64-character SHA-256, and no path twice.
4. Files key: the data file's top-level files must exist, be an integer, and equal the number of files TREE lists. Otherwise the run stops with "data file files key is <n or missing>, TREE lists <m> files".
5. Every text input must be UTF-8 with no byte-order mark and no carriage return.
6. Table: the header is exactly the 19 columns in order. Every line has exactly 19 cells, and one that does not stops the run with its line number. That is how a tab or a line break inside a cell shows.
7. path_row is a number and unique. action is show, beside, lines or none. root_line is yes or no. counts is done, left or not counted.
8. Root's lines file (optional, no header): each line is path_row, a tab, one line in the four-part form. Every row with root_line yes must have its line. A path_row given twice, or a line for a row whose root_line is no, stops the run. Without the file, any root_line yes row stops the run.
9. Pick lines file (PAB101 point 3; optional, no header): each line is path_row, a tab and the words. The run stops, naming the line, on a path_row given twice or not in the table, on a row whose action is not show or beside, on empty words (blank after trimming) and on a line that is not 2 cells. Every show row must have exactly one pick line, or the run stops naming the row. A beside row may have one.
9b. Replace lines file (PAB103; optional, no header): each line is the tile id, a tab, the exact text of one line the tile has in build P, a tab, the new text. The run stops, naming the line, when: the line has not exactly 3 cells; the tile id is not in the data file; no show row of the table names that tile (the tile id of the show row's slot); the same tile and old text are given twice; the old text is the text of no line of that tile, or of more than one; the new text is empty (blank after trimming) or equal to the old; or the line has a display field. A line with a display field quotes the plan, and this tool never replaces it (PAB105 point 3).
10. Items file (optional): the header is exactly slot, code, new_src, new_bytes, new_sha256, new_dest, new_name, stamp, caption. Every line has 9 cells, and every cell but caption is filled. The slot must name exactly one moment or item, and the file checks of rule 15 apply.

10b. Plain words file (PAB105 point 2; optional, no header): one word or phrase on a line, UTF-8. The run stops, naming the line, on an empty line (blank after trimming), on a line with a tab, and on an entry given twice, compared without regard to case. An entry is taken as written, spaces inside it included.

## Plain words (PAB105 point 2)

With the file, after all the checks of the inputs and rows, the tool reads every text it would put into the data file from its inputs:
- the table: new_name and stamp of every show or beside row, the stamp of a lines row that carries one, and the scope and the words of every line in the lines column;
- root's lines file: the scope and the words of every root line;
- the pick lines file: the words of every pick line;
- the replace lines file: the new text of every replacement;
- the items file: code, new_dest, new_name, stamp and caption of every item (the cells written into the data file; caption only when filled);
- the command line: the --updated text.

An entry is found where it stands in a text, without regard to case, with no letter and no digit (Python isalnum) directly before it or directly after it. So "sent" is not found in "sentence", "SENTENCE" is found in "sentence", and "item_a.png" is found in "assets6/shown/ITEM_A.png". The tool reads all of these texts first, then stops once listing every find, one per line: the input file, its row or line, the part, and the entry. Nothing is written when anything is found. Not read: the tool's own fixed words (the Moment lead, the bin words as written, "Rests on a working pick: ", the closing sentence, the legend), the bins and the sources of the lines, and the paths now_image and new_src. Root writes the real list.

## Rules for each row

11. Empty slot (PAB101 point 1): the row is taken without resolving a slot. It must have action none and root_line no, with columns 6 to 15 (now_image to lines) all empty. Otherwise the run stops naming the row. It names no tile, and its counts word counts like any row's.
12. Slot: tile/k names exactly one moment of that tile, or tile/extra/code names exactly one item of its extra. The tile may be in tiles or tellKeys.tiles. show and beside on an extra slot stop the run.
13. now_image equals the slot's image in the data file. now_sha256 equals that path's SHA-256 in TREE, and a path not in TREE stops the run.
14. A line is four non-empty parts joined by " | ", and its bin is exactly passed, fault or not judged. Several lines are joined by " || ".
15. show and beside rows must have new_src, new_bytes, new_sha256, new_dest, new_name and stamp. An empty new_dest stops the run ("root names it").
16. new_src is a relative path under r6/ with no "..". It must exist, with exactly new_bytes and new_sha256.
17. new_dest is exactly assets6/shown/ plus the file name of new_src. If TREE has that name, it must have equal bytes, and then nothing is added. If another row or item has that name, it must have equal bytes, and then it is added once.
18. lines and none rows have new_src, new_bytes, new_sha256 and new_dest empty. A none row has no stamp and gains no line. A lines row must gain a line or carry a stamp.
19. No slot has action show twice.
20. Beside (PAB101 point 2): the lines may be in any of the three bins, but the row must gain at least one not judged line, from the table or from root's lines file.
21. Page total: TREE's count plus the new names must be 5,000 or fewer.
22. Counts: when the table has at least one row, the rows marked done plus the rows marked left must be exactly 67. With no rows the counts are not written or tested.

## How the table lands

22b. Replacements first (PAB103): before any line is appended, the one faceLines object found by rule 9b gets the new text. It keeps its kind, its other fields and its place.

23. show: the moment's image becomes new_dest and its stamp becomes column 14. Appended to the tile's extra: {image: now_image, name: column 13, code: the moment's code, stamp: the old stamp, comparisonOnly: true}.
24. beside: appended to extra: {image: new_dest, name: column 13, code: still, stamp: column 14, comparisonOnly: true}.
25. A lines row with a stamp sets the slot's stamp to column 14.
26. Lines land in table order, appended to the tile's faceLines. For each row, its table lines come first, then root's line, then its pick line. Each line's text is "<Bin with a capital> (<scope>): <words>". On a row whose slot names a moment, a bin line (from the table or from root's lines) is led by "Moment <k> · " (the word Moment, a space, the slot's k, a space, a middle dot U+00B7, a space; PAB102). An example is "Moment 3 · Not judged (the edge of the shield): ...". A row on an extra item gets no lead. Its kind is fault for the bin fault and label for passed and not judged. A pick line is {kind: pick, text: "Rests on a working pick: " + the words}, with no Moment lead.
27. Every tile that gains any line, a pick line included, gains once and last {kind: label, text: "A No is an observation at one place and clears no still. Only Brandon approves a look."}.
28. Root's items are appended to their tile's extra after the table's items, with the keys image (new_dest), name, code, stamp, captionExtra (only if caption is filled) and comparisonOnly true. A tile named only by an item counts as named.
29. updated becomes --updated.
30. files becomes TREE's count plus the new names in ADD-N.tsv (PAB100).
31. groundMarks.stills["6"] becomes {done, left} from the table, only when the table has at least one row.
32. The legend pair ["Not judged", "No proved test has judged this scope. It is neither passed nor a fault. A count is not an approval, and only Brandon approves a look."] is added last. That happens only when a line of the three bins is gained and the legend has no entry named Not judged. A pick line alone does not add it.

## Checks after landing

32b. Old lines (PAB103): every tile the table or the items name keeps the lines it had in build P, in the same number, order and kind, with all fields equal except the text of the replaced ones, which must be the new text. Any other difference stops the run.

33. Every tile the table and items do not name is equal before and after.
34. No top-level key other than updated, legend, groundMarks, tiles, tellKeys and files changes. Inside tellKeys only tiles may change, inside groundMarks only stills["6"], and the old legend entries stay as they were.
35. files equals TREE's count plus ADD-N. The output reads back to the same object.

## Outputs

36. ADD-N.tsv: new_dest, new_src, bytes, sha256 for each new name, pictures only. data6.js is not listed; it takes the place TREE already lists for it.
37. CHANGES-N.md (headed "# CHANGES-N") has one line for each table row in table order. A slot row shows before and after: the before is always build P's picture and stamp (PAB101 point 4), and the after is the state once that row is landed. It also gives the lines gained and the source of each, whether a pick line was gained, and the counts word. An empty-slot row reads "path_row N | no slot (not on the page) | none | counts: <word>". There follow one line per root item, then one line per replacement ("- replaced (replace lines line N) | tile T | old: ... | new: ..."), then the tiles closed with the sentence, and the lines for updated, groundMarks.stills["6"], legend and the files key.
38. CHECK-N.json: every check and its result, the counts (lines_replaced among them), the inputs (replace_lines among them; with a plain words file, plain_words with its path, bytes and SHA-256), page_files_after_build, files_key {before, after}, and the output data6.js bytes and SHA-256. With a plain words file it gains the check "plain words", whose detail gives the number of entries and of texts read and says nothing was found. Without the file CHECK-N.json has neither. The tool field reads "page_patch6.py (PAB98 with PAB99 to PAB105)"; the build number is in the record names, not in a field.

## Settled (PAB105, root's pick 529)

A line with a display field: the stop is the rule (rule 9b). MEASURED on build 18: 802 of its 4,161 faceLines have a display field, all of kind change. List B stays root's own check, row for row against the path file; the tool cannot do it, because scope is not a column and the path file is not an input.

## Not checked by code (root's or a reader's)

The plain words of new_form, queue_row, note and sources (not written into the data file), and whether the plain words list itself is the right one.

## Files in r6/marks/out/pab105/

page_patch6.py (the tool), DIFF-105.txt (diff -u pab103/page19_patch5.py page_patch6.py), RUN-105.md, CONTROLS-105.md, make_fixture105.py (builds fixture/), run_controls105.py (it reads ../pab103/page19_patch5.py for the identity controls), fixture/, FIXTURE-MANIFEST-105.tsv. Also three earlier tries, kept and renamed: fixture_NOT-PROVED-two-plain-words-controls-wrong/, make_fixture105_NOT-PROVED-two-plain-words-controls-wrong.py and run_controls105_NOT-PROVED-two-plain-words-controls-wrong.py (two plain-words controls of mine expected one find where the made-up fixture rightly gives two; the tool did not change).

Root's working picks; not Brandon's rule, not an approval.
