# RUN-103 | page19_patch5.py: how to run it and every rule it checks

Written by painter_ab, Thu Dec 3 2026. This file stands alone. It covers PLAN-FORMAT-19.md as amended by PAB99 to PAB103. Root's working picks; not Brandon's rule, not an approval.

## Command line

Run it from /home/user/workspace:

    python3 -B r6/marks/out/pab103/page19_patch5.py \
      --data r6/marks/out/root_page19/build18/data6.js \
      --tree r6/marks/out/root_page19/build18/TREE-18.tsv \
      --table <path of PAGE-PLAN-24.tsv> \
      --root-lines <path of your lines file> \
      --pick-lines <path of your pick lines file> \
      --replace-lines <path of your replace lines file> \
      --items <path of your items file> \
      --updated '<the text for updated>' \
      --out <new output folder> \
      --base /home/user/workspace

--data, --tree, --table, --updated and --out are required. --root-lines, --pick-lines, --replace-lines and --items are optional; leave out any you do not have. A table with a show row needs --pick-lines. --base is the folder new_src paths are read from (default /home/user/workspace).

Exit 0 prints a line starting OK:, and the new folder holds data6.js, ADD-19.tsv, CHANGES-19.md and CHECK-19.json. Exit 1 prints a line starting FAULT: on stderr. It names the table line and path_row, or the line of the lines, pick lines or items file, and "Nothing was written." No output folder is made.

Proof by identity: a table of the header alone, no --root-lines, --pick-lines, --replace-lines or --items, and --updated 'Nov 30, 2026, 7:33 PM MT' give data6.js back byte for byte. MEASURED on build 18's real data6.js and TREE-18.tsv with my own header-only table: cmp equal, files 3127 -> 3127.

## How it works

The tool uses the standard library only (argparse, copy, hashlib, json, os, sys). It makes no network call, copies no picture and deletes nothing. It reads only its inputs and the new_src files it hashes. Every check below runs before anything is written. Only then is the output folder made with os.mkdir and the four files opened in mode x. If the disk fails during those four writes, a part-written folder can be left, but the tool never writes into a folder that already existed.

## Inputs and their form

1. Output folder: the run stops if it exists.
2. Data file: window.RR6_DATA= + JSON + ;\n. The run stops unless json.dumps(obj, ensure_ascii=False) with default separators gives the file back byte for byte. Tile ids must be unique across tiles and tellKeys.tiles.
3. TREE: header path, bytes, sha256. Each row has 3 cells, integer bytes and a 64-character SHA-256, and no path twice.
4. Files key: the data file's top-level files must exist, be an integer, and equal the number of files TREE lists. Otherwise the run stops with "data file files key is <n or missing>, TREE lists <m> files".
5. Every text input must be UTF-8 with no byte-order mark and no carriage return.
6. Table: the header is exactly the 19 columns in order. Every line has exactly 19 cells, and one that does not stops the run with its line number. That is how a tab or a line break inside a cell shows.
7. path_row is a number and unique. action is show, beside, lines or none. root_line is yes or no. counts is done, left or not counted.
8. Root's lines file (optional, no header): each line is path_row, a tab, one line in the four-part form. Every row with root_line yes must have its line. A path_row given twice, or a line for a row whose root_line is no, stops the run. Without the file, any root_line yes row stops the run.
9. Pick lines file (PAB101 point 3; optional, no header): each line is path_row, a tab and the words. The run stops, naming the line, on a path_row given twice or not in the table, on a row whose action is not show or beside, on empty words (blank after trimming) and on a line that is not 2 cells. Every show row must have exactly one pick line, or the run stops naming the row. A beside row may have one.
9b. Replace lines file (PAB103; optional, no header): each line is the tile id, a tab, the exact text of one line the tile has in build 18, a tab, the new text. The run stops, naming the line, when: the line has not exactly 3 cells; the tile id is not in the data file; no show row of the table names that tile (the tile id of the show row's slot); the same tile and old text are given twice; the old text is the text of no line of that tile, or of more than one; the new text is empty (blank after trimming) or equal to the old; or the line has a display field (see Open point below).
10. Items file (optional): the header is exactly slot, code, new_src, new_bytes, new_sha256, new_dest, new_name, stamp, caption. Every line has 9 cells, and every cell but caption is filled. The slot must name exactly one moment or item, and the file checks of rule 15 apply.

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
30. files becomes TREE's count plus the new names in ADD-19.tsv (PAB100).
31. groundMarks.stills["6"] becomes {done, left} from the table, only when the table has at least one row.
32. The legend pair ["Not judged", "No proved test has judged this scope. It is neither passed nor a fault. A count is not an approval, and only Brandon approves a look."] is added last. That happens only when a line of the three bins is gained and the legend has no entry named Not judged. A pick line alone does not add it.

## Checks after landing

32b. Old lines (PAB103): every tile the table or the items name keeps the lines it had in build 18, in the same number, order and kind, with all fields equal except the text of the replaced ones, which must be the new text. Any other difference stops the run.

33. Every tile the table and items do not name is equal before and after.
34. No top-level key other than updated, legend, groundMarks, tiles, tellKeys and files changes. Inside tellKeys only tiles may change, inside groundMarks only stills["6"], and the old legend entries stay as they were.
35. files equals TREE's count plus ADD-19. The output reads back to the same object.

## Outputs

36. ADD-19.tsv: new_dest, new_src, bytes, sha256 for each new name, pictures only. data6.js is not listed; it takes the place TREE already lists for it.
37. CHANGES-19.md has one line for each table row in table order. A slot row shows before and after: the before is always build 18's picture and stamp (PAB101 point 4), and the after is the state once that row is landed. It also gives the lines gained and the source of each, whether a pick line was gained, and the counts word. An empty-slot row reads "path_row N | no slot (not on the page) | none | counts: <word>". There follow one line per root item, then one line per replacement ("- replaced (replace lines line N) | tile T | old: ... | new: ..."), then the tiles closed with the sentence, and the lines for updated, groundMarks.stills["6"], legend and the files key.
38. CHECK-19.json: every check and its result, the counts (lines_replaced among them), the inputs (replace_lines among them), page_files_after_build, files_key {before, after}, and the output data6.js bytes and SHA-256.

## Open point (PAB103)

A line with a display field. app.js prints line.display || line.text. MEASURED on build 18: 802 of its 4,161 faceLines have a display field, all of kind change, and in 126 of them display differs from text. Setting only text on such a line would leave the page showing the old display. Built: a replacement of a line with a display field stops the run (rule 9b). Root decides whether display should take the new text, be dropped, or have a fourth cell.

## Not checked by code (root's or a reader's)

The tool cannot tell whether the rows marked done or left are the path file's 67 List B rows, because scope is not a column and the path file is not an input. Also unchecked: the plain-words rule for columns 13 to 15 and for pick words, new_form, queue_row, note and sources.

## Files in r6/marks/out/pab103/

page19_patch5.py (the tool), DIFF-103.txt (diff -u pab102/page19_patch4.py page19_patch5.py), RUN-103.md, CONTROLS-103.md, make_fixture103.py (builds fixture/), run_controls103.py, fixture/, FIXTURE-MANIFEST-103.tsv.

Root's working picks; not Brandon's rule, not an approval.
