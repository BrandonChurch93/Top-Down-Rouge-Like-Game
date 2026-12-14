# THE KIT'S JOIN: what a seat with room runs when main holds B2

Written by the kit's builder (kit_builder), Dec 9, 2026, 10:48 PM MT (clock read), on the lead's order of 10:23 PM MT
(kt24): "NO fetch of main by you. When B2 is main a seat with room merges it under your heads (KIT 122, then KIT 124
and KIT 125 over it) and runs what you name ... Write now, in your record, the few lines that seat must run and what
must be true after." My clone has no room for the fetch (1,135 MB free; one fetch by sha cost 289 MB).

## THE THREE HEADS, in this order, each ONE new sha, none rebased, none forced, main never pushed

| step | branch | head as pushed | what it is |
|---|---|---|---|
| 1 | agent/world-kit-boss-plate | e13a32b76e7ada742dae6ffd0cf85724719d43bb (plus the one commit that brings this file) | KIT 122: the boss's plate, the title's rider (a working picture, not approved), the portraits |
| 2 | agent/world-kit-frame-4 | eb18cf1b03ef2e54c367e38d7af16a1c1aceaf81 | KIT 124: panel.frame, the fourth take, A WORKING PICTURE, NOT APPROVED; one commit undoes it |
| 3 | agent/world-kit-w3 | b3df8abe7dee705bb29d97e68ce16d6831e63b20 | KIT 125 (W3): the wide trigger cap and the two square pips cut to the size they are drawn at |

Step 1 merges main (by its full sha) into the branch. Step 2 merges the child of step 1 into its branch. Step 3
merges the child of step 2 into its branch. `agent/world-kit-strips` (KIT 126) is a working table, NOT TAKEN into a
round: it is merged nowhere. KIT 127 (`agent/world-kit-ribbon`) lands with the screens app builder's sha, not here.

## THE LINES, for each step

```
df -m . | tail -1                                   # the free space, before each job that writes much
git switch <branch>
git merge --no-ff <the full sha under it>           # the message ends with the trailer, once:
                                                    # Co-authored-by: Perplexity <noreply@perplexity.ai>
npm run -s parts && npm run -s parts -- --check
```

IF THE MERGE STOPS ON A MADE FILE (public/assets/ui/**, assets-src/ui-kit/kit.json, BASE-TABLE.md, lossless/**,
src/ui/part-edges.json, parts/**): no hand in it. Take either side whole (`git checkout --theirs -- <file>`), then
make it anew, in this order, and commit what moves (the pack, public/assets/ui alone, in a commit of its own):

```
export PYTHONDONTWRITEBYTECODE=1
node pipeline/art/ui_kit.mjs --take && node pipeline/art/ui_kit.lossless.mjs && node pipeline/art/ui_kit.mjs --take
for m in bands/make.py floors/make.py faces/make.py faces/inset.py; do python3 assets-src/ui-kit/$m; done
node pipeline/art/ui_kit.mjs --take && node pipeline/art/ui_kit.mjs --check        # last word: whole
node pipeline/art/ui_kit.base_table.mjs && python3 assets-src/ui-kit/owed/make.py
python3 tests/ui/fit/part-edges.py && node pipeline/art/ui_kit.trim.mjs --check
npm run -s parts
```

A stop on a file that is written by hand (pipeline/art/ui_kit*.mjs, assets-src/ui-kit/binds.json, RECIPE.md, a test of
tests/world/kit, work/reports/kit_builder.md) is NOT the seat's to close: say the file to the kit's builder and stop.

THEN THE MEASURE, ALONE on the machine (about 27 minutes; it writes dist/ and needs the room of a build):

```
M=/tmp/kit-join bash assets-src/ui-kit/join/measure.sh     # done when /tmp/kit-join/done is there
node tools/pre-push.mjs --trailers                         # the trailers alone; it asks main of the remote by its one ref
```

## WHAT MUST BE TRUE AFTER, for each of the three

1. `/tmp/kit-join/sha.txt`: the same sha twice and nothing under it (a clean tree, no `__pycache__`).
2. `/tmp/kit-join/checks.txt`: every line begins with `0 `, BUT the line of `picture-memory --check`, which may
   begin with `1 ` for one reason alone: its first line "FAIL pipeline/PICTURE-MEMORY.tsv is not current" (the table
   is its keeper's, made anew at the join, not by the kit). Its line `peak` must stay at or under 300 MB and its line
   `played` at or under the tripwire of 290 MB. MEASURED by me before B2: KIT 122 and KIT 124 peak 293.5 MB, KIT 125
   peak 289.9 MB; played 248.5 MB on all three.
3. `node pipeline/art/ui_kit.mjs --check` (in checks.txt) ends "0 lacking, 260 files, <bytes>, whole", 257 parts on
   255 pictures, 7 by code. MEASURED before B2: 29,667,790 B (KIT 122), 29,694,825 B (KIT 124), 29,062,084 B (KIT 125).
4. `tsc` 0; `quick.log`, `parts.log`, `parts_check.log`, `kit.log`, `build.log` each end `exit 0`; kit.log has no
   failed test (before B2, not alone, on KIT 125's f6e8411b: 55 files with the two quick ones, 385 passed, 15 expected fail).
5. `others.log`: no failed test BUT these two of tests/ui/binders/codex_bestiary.test.ts, red on main before me and
   cured by the third screens helper's 440bf727, not by the kit: "THE PANEL GROWS ..." and "the measured frame made
   smaller as the kit makes its smallest names the four it names as cut ...". If main holds 440bf727 they must be green.
6. `more.txt`: the last line of `npm run marks`, said word for word in the hand-in.
7. The trailer check prints nothing.
8. A red for a time limit is run again alone before it is called a fault, and named with both times. A failure for
   space is not a red test.

The seat then says to the lead, for each head: the full sha, which main it holds, the lines above as MEASURED, what it
did NOT run by name, whether src/data/MANIFEST.json or a stored ride moves (the kit stores no ride), and pushes the
branch. The words of the hand-in that are the kit's own (what each head holds, its slips, its list of faults for the
look sample) stand in work/reports/kit_builder.md, newest on top.
