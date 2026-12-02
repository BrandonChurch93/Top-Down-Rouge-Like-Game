# CHECK of approved_set_compiler, run 3 (check 10)

Checked Dec 2, 2026, 1:25 PM MT, on `README.md` (sha256 begins f9f20588f9e0bf9c) and `NOTES.md` (begins 3e4d64acd5f69fc9) as mended; copies in `kit_checker/approved/`. Output of my second run of the script: `kit_checker/runs/verify-mine-2.txt`.

## Open after run 2

Nothing for the compiler's words. A 0, B 0, C 0, D 0. One line is still to come by ruling KIT-11 point 2 (below).

- A1 mended: `README.md` line 29 says which ids are the reading of `PLAN.md` (with the lines 318, 324, 342 and 449, each read by me: they hold those ids) and which are the reading of Project Planner of Dec 2, 2026 (ruling APPROVED-1), Brandon's to change. No line of `README.md` or `NOTES.md` now calls the ids of SC1 to SC6, FX4 to FX7, MU5 to MU10, UI13, UI14, UI8-1 or UI8-2 the reading in `PLAN.md` (`NOTES.md` line 88 says that `PLAN.md` line 464 names only the Round 4 effects and mutations).
- D1 mended: `README.md` line 7 says that the brackets in the table also name keys and that the rule says whose reading.
- D2 mended: `README.md` lines 16 and 24 say rejected or not taken, and that he did not speak against `LA9`.
- D3 mended: `README.md` line 5 says the folder held no picture.
- Run 3, 1:26 PM MT: the docstring line of KIT-11 point 2 is in `verify.py` (sha256 begins a13056562c47e2cb). MEASURED by diff against my copy of run 1: three lines added in the docstring, nothing else. It says the script is a record of the planning's run and that the Builder's check is `sha256sum -c MANIFEST.sha256`. Run again by me from my copy: PASS, 172 rows, 0 failures; my `VERIFY.txt` equals the compiler's (`kit_checker/runs/verify-mine-3.txt`). Open: 0.
- D4 ruled by the lead (KIT-11 point 2): `verify.py` and `VERIFY.txt` are not laid in `references/approved/`; they go under `research/round7/reports/approved_set_compiler/`. The compiler adds one line to the docstring of `verify.py` and runs it once more. That line is read in my last run.
- `APPROVED.tsv`, `keys.json`, `MANIFEST.sha256` and `verify.py`: byte for byte as in run 1 (cmp against my copies). `verify.py` run again by me: PASS, 172 rows, 0 failures; my `VERIFY.txt` equals the compiler's.
- Quotes: `README.md` 26, `NOTES.md` 36, 0 not found in `PLAN.md` at 5cf695e2. No character outside ASCII. No exclamation point outside his words.

What follows is the sheet of run 1, kept as the record.

## Run 1 (check 10)

Checked Dec 2, 2026, 1:21 PM MT, on the files in `round7/approved_set_compiler/` as they stand.
Files: `APPROVED.tsv`, `keys.json`, `MANIFEST.sha256`, `README.md`, `SETTLED-DIFFERENCES.md`, `REJECTED.tsv`, `NOTES.md`, `verify.py`, `VERIFY.txt`, `contact-sheet-1.jpg` to `contact-sheet-6.jpg`.
My run of its script: a copy of `verify.py` with `APPROVED.tsv`, `keys.json` and `MANIFEST.sha256` in `kit_checker/approved/`, so that nothing was written in the compiler's folder. Output: `kit_checker/runs/verify-mine.txt`.

## Count by kind

| Kind | Count | Of these the lead's to rule |
|---|---|---|
| A. Breaks a house rule or his words | 1 | 0 |
| B. Contradiction between files | 0 | 0 |
| C. A guess left to the Builder | 0 | 0 |
| D. Smaller | 4 | 1 (D4) |

The list itself (`APPROVED.tsv`, `keys.json`, `MANIFEST.sha256`) has no fault. All five points are words in `README.md` and `NOTES.md`, and whether `verify.py` is laid.

## What passes

- `verify.py`, run by me: PASS, 172 rows, 0 failures (named 17, set 155; 17 distinct quotes; 66 quotes inside changes; 424489791 bytes). My `VERIFY.txt` equals the compiler's, byte for byte.
- Every passage in double quotation marks in `README.md` (26), `SETTLED-DIFFERENCES.md` (9) and `NOTES.md` (36) is an exact part of `PLAN.md` at 5cf695e2, and where a line number follows, that line holds it. The 13 rows of `REJECTED.tsv`: each quote is on its `plan_line`, and the date is that of the section.
- No character outside ASCII and no exclamation point outside his words in the three Markdown files.
- `keys.json` equals `keys` in `config/showcase.json`: 172 entries, 0 differences by key, file, what and tier. `kit/04-LOOK.md` and `kit/06-ASSETS.md` list exactly these keys.
- File names: `Dusk Knight - Approved - <KEY> - <What> - <W>x<H>.png`, the project name first and the pixel size last (house rule 12); none twice (house rule 11; `verify.py` checks it without regard to case).
- The six contact sheets, looked at by me: the headings give 9 and 4, 27, 8 and 6, 56, 32, 28 and 2, which is 172. Every thumbnail has its key and what it shows under it; no label is cut or laid over another. The figure that `what` names is where it says on the eight sheets of Round 3 (`KN1-1` left; `MO1-1` top left, a horse; `MO2-2` top middle; `MO5-3` right, white; `MO9-3` right, spotted; `MO12-3` right, pale).
- `SETTLED-DIFFERENCES.md` has 8 entries, the same eight as `settled` in the config.

## Rows checked by hand against PLAN.md

Is the picture carried by the quoted words? 13 rows, more than the ten asked.

| Key | PLAN.md line | Carried | By what |
|---|---|---|---|
| `KN1-1` | 282 | yes | his words hold the id |
| `MO1-1` | 283 | yes, as a reading | he wrote MO1; line 339 reads it as MO1-1 and says To confirm; the row, the key's `what` and the README say to confirm (APPROVED-1 point 5) |
| `MO12-3` | 283 | yes | his words hold the id (he typed mO12-3); line 340 |
| `MO14-2` | 429 | yes | he typed m014-2; the bracket on line 429 and line 462 read it as MO14-2 |
| `LA7` | 429 | yes | his words hold the id; line 463 says he wants LA7 and LA8 in the game. They are a pick of two lands, not praise of the painting |
| `EN14` | 284 | yes | all the enemies; line 318 gives EN1 to EN27 |
| `CO3` | 298 | yes | the dice, read as dyes on line 298; line 342 gives CO3 and CO4 |
| `UI18-2` | 449 | yes | both the heights; the bracket on line 449 gives UI18-1 and UI18-2; his change is carried |
| `UI8-2` | 309 | yes | the outfitter; line 324 gives UI8, and sheet 6 shows UI8-1 as the Stable and UI8-2 as the Outfitter |
| `UI9-4` | 357 | yes | his words hold the id |
| `SC3` | 313 | yes, id not in PLAN.md | the first views, read on line 313 as finished views. No line of `PLAN.md` holds SC1 to SC6 (script). The ids are the reading of APPROVED-1 |
| `FX6-4_m2` | 433 | yes, id not in PLAN.md | all the new effects; line 464 says only the Round 4 effects and mutations. FX4 to FX7 is the reading of APPROVED-1 point 2 |
| `UI13-3` | 441 | yes, id not in PLAN.md | the new treasure screens; line 466 names no id. No line of `PLAN.md` holds UI13 or UI14 (script) |

## A. His words

A1. `README.md` line 29, and `NOTES.md` line 56.
  The words: `set (155 pictures): his words praise a group or a screen, and the ids come from the reading of those words in PLAN.md.`
  What is wrong: for four groups `PLAN.md` gives no id with those words: SC1 to SC6, FX4 to FX7 with MU5 to MU10, UI13 and UI14, and the two keys UI8-1 and UI8-2 (line 324 says UI8). `NOTES.md` line 88 says so itself for FX. Ruling KIT-8 says no line calls them the reading in `PLAN.md`, and `kit/04-LOOK.md` line 103 and `kit/06-ASSETS.md` (over 8 tables) now send the reader to `references/approved/README.md`, The rule, for the reading of Project Planner. The rule does not hold it, and says the other thing.
  What would mend it: in The rule, for example: `set (155 pictures): his words praise a group or a screen. Where PLAN.md names the ids (EN1 to EN27 and LA1 to LA6 on line 318, UI6-2 and UI8 on line 324, CO1 to CO4 on line 342, UI18-1 and UI18-2 on line 449) they are its reading. Where it names none (SC1 to SC6; FX4 to FX7 and MU5 to MU10; UI13 and UI14; UI8-1 and UI8-2 as the two screens of UI8) they are the reading of Project Planner of Dec 2, 2026 (ruling APPROVED-1), and Brandon's to change.` The same in `NOTES.md` line 56. The sha256 of `README.md` changes; no kit file holds it (script: 0 hits in the kit for the first 8 characters of the sha256 of `README.md`, `APPROVED.tsv`, `keys.json` and `MANIFEST.sha256` as they stand).

## D. Smaller

D1. `README.md` line 7: `Square brackets after a quote hold a reading of dictated words.` In the table His words the brackets of W4, W6, W8, W13, W14 and W16 also name keys. One sentence more, as `kit/04-LOOK.md` line 103 has it.
D2. `README.md` lines 16 and 24: `REJECTED.tsv: each direction he rejected, in his words.` One of the 13 rows is not a direction he rejected in words: LA9 (the row itself says not taken, he named LA7 and LA8; the words are `can we do LA7 and LA8?`). Say rejected or not taken. `kit/06-ASSETS.md` line 319 lists LA9 with the pictures that are never a look reference, which holds either way.
D3. `README.md` line 5: `Before that day the folder was empty on purpose.` MEASURED: at 5cf695e2 `references/approved/` holds one file, `README.md`. Say it held no picture.
D4. For the lead. `verify.py` and `VERIFY.txt` are on the lead's list of the compiler's files, but `README.md`, What is here, and `kit/06-ASSETS.md` (the table of what lies in `references/approved/`) do not name them. If they are laid in the repo: `verify.py` reads `/tmp/dk_integrate` and writes `VERIFY.txt` beside itself, so a Builder cannot run it as it stands. Either they stay out of the repo (then nothing changes), or the docstring says it was run by the planning on Dec 2, 2026, and that the Builder's check is `sha256sum -c MANIFEST.sha256`.

## For the lead

- A1 needs no ruling: KIT-8 has ruled it. The compiler mends the two lines.
- D4: lay `verify.py` and `VERIFY.txt` or not.
- Not a fault, to know: LA7 and LA8 stand on words that ask for the two lands (`can we do LA7 and LA8?`), read on line 463 as He wants LA7 and LA8 in the game. The kit says the land paintings are approved for colour, materials and props, which fits.
