# RUN-100 | page19_patch2.py: the files key (PAB100)

Written by painter_ab, Thu Dec 3 2026. Root's working picks; not Brandon's rule, not an approval.

page19_patch2.py is page19_patch.py of r6/marks/out/pab98/ with the PAB100 change only. DIFF-100.txt is diff -u of the two. Everything in RUN-98.md stands except open point 2 (the files key), which PAB100 decides.

## The command line for root

Run it from /home/user/workspace, as before, with only the file name changed:

    python3 -B r6/marks/out/pab100/page19_patch2.py \
      --data r6/marks/out/root_page19/build18/data6.js \
      --tree r6/marks/out/root_page19/build18/TREE-18.tsv \
      --table <path of PAGE-PLAN-24.tsv> \
      --root-lines <path of your lines file> \
      --items <path of your items file> \
      --updated '<the text for updated>' \
      --out <new output folder> \
      --base /home/user/workspace

--root-lines and --items stay optional.

## What changed

1. Before anything is written, right after TREE is read, the tool stops if the data file has no files key, or if the key is not an integer equal to the number of files TREE lists. The message names both numbers: FAULT: check files key: data file files key is <n or missing>, TREE lists <m> files.
2. The built data file's top-level files is set to the page's file count after the build: TREE's count plus the new names in ADD-19.tsv. This is the number written as page_files_after_build. A name that TREE already lists with equal bytes, or one used on two rows or items with equal bytes, is counted once or not at all, as ADD-19.tsv lists it.
3. An after-check stops the run if files is not TREE plus ADD-19. files has joined updated, legend, groundMarks.stills["6"] and the named tiles as the only places that may change.
4. CHECK-19.json has files_key {before, after} at the top level, and files_key_before and files_key_after in counts. CHANGES-19.md has one line: files key: <before> -> <after> (TREE <m> plus <k> new names in ADD-19.tsv).
5. The proof by identity holds. With a header-only table, the key stays put (nothing is added) and the data file comes back byte for byte. MEASURED on build 18's real data6.js and TREE-18.tsv with my own header-only table: cmp equal, files 3127 -> 3127.
6. The order of checks has one effect worth knowing. The files-key check comes before the 5,000 check, so a data file that does not match its TREE stops on the files key, even if the total would also be too high.

## What did not change

Every other line of page19_patch.py, all of its checks and their order, and the open points in RUN-98.md other than point 2. Nothing in r6/marks/out/pab98/ was changed. MEASURED: the SHA-256 of its 12 top-level files is the same after this work as in the PAB98 hand-in. The pab98 fixture's data file has files 0 against 13 in its TREE, so under page19_patch2.py every control run on it would stop on the files key. The controls are therefore run again on a new fixture in r6/marks/out/pab100/fixture/, built by make_fixture100.py, which is make_fixture.py and make_fixture99.py in one file, with files set to the TREE count, plus three data files: bad-files (12), no-files (no key) and big (4999, which goes with TREE-FX-4999.tsv).

## Files in r6/marks/out/pab100/

page19_patch2.py, DIFF-100.txt, RUN-100.md, CONTROLS-100.md, make_fixture100.py, run_controls100.py, fixture/, FIXTURE-MANIFEST-100.tsv. The first fixture and run script are kept as not proved: fixture_NOT-PROVED-no-4999-data/, make_fixture100_NOT-PROVED-no-4999-data.py, run_controls100_NOT-PROVED-no-4999-data.py. With them, C06 and C16e stopped on the files key, not on the total.

Root's working picks; not Brandon's rule, not an approval.
