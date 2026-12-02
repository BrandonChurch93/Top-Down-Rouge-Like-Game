# Record of kit_checker

kit_checker checked the build kit of Dusk Knight on Dec 2, 2026 (Mountain Time), before Project Planner laid it, and again after rulings KIT-15 to KIT-23. It wrote no kit file and mended none. The results are `CHECK.md` (the first check) and `CHECK-2.md` (after the rulings).

## The files

- `CHECK.md`: the whole kit at the first check. Counts by check 1 to 10, the house rules rule by rule, what stood open and whose.
- `CHECK-2.md`: the whole kit after rulings KIT-15 to KIT-23: the open faults, what ran, ruling by ruling, the faults found and mended, and what the lead lays with the kit.
- `CHECK-kit_rules_writer.md`, `CHECK-kit_subject_writer.md`, `CHECK-kit_look_writer.md`, `CHECK-kit_method_writer.md`, `CHECK-kit_order_writer.md`, `CHECK-approved_set_compiler.md`: one sheet a helper. The newest run is on top; the older runs, with every fault and how it was mended, are kept below.
- `notes/cold-read.md`: the notes of the cold read (check 9).
- `runs/`: the prints of the scripts.
  - `<writer>-<n>.txt`: `kc.py` on that writer's files at run n. `rules-2-cross.txt`: `cross.py` on the rules writer's files alone.
  - `merged-<n>-<script>.txt`: that script on the sixteen files together at run n (1 to 4 the first check; 5 and 6 after KIT-15 to KIT-18; 7 after KIT-19; 8 after KIT-20; 9 after KIT-21; 10 after KIT-22 and 11 after KIT-23, the short scripts alone). `merged-6-quotes.txt` is the print of `quotes2.py`.
  - `merged-<n>-sha256.txt`: the sha256 of the sixteen files as read; `merged-<n>-sha256-mailed.txt`: the values the writers mailed, typed from their mails.
  - `merged-<n>-newnumbers.txt`, `merged-<n>-template-new.txt`: the prints of `newnum.py` and `tmplnew.py`.
  - `rules-table.txt`, `rules-table-<n>.txt`: the prints of `rules.py`.
  - `merged-4-words.txt` (non-ASCII characters and exclamation points), `merged-6-afternoon-cite.txt` (the lines that quote his words of the afternoon) and `merged-6-vercel-pages.txt` (the sentences of the two pages of Vercel that the kit quotes, as fetched on Dec 2, 2026): commands typed once, not files of `tools/`.
- `tools/`: the scripts. They only read.

## The scripts

`<dir>` is a folder that holds `AGENTS.md`, `kit/` and `config/` as the repo does. Run from the folder that holds `tools/`.

- `python3 tools/kc.py <dir>`: checks 1, 2, 3, 4, 7 and 8, file by file. It prints flags to read by hand and the totals.
- `python3 tools/cross.py <dir>`: check 5, the files agree.
- `python3 tools/heads.py <dir>`: every pointer from one kit file to a heading of another.
- `python3 tools/quotes.py <dir>`: every passage in double quotation marks, an exact part of `PLAN.md` or not.
- `python3 tools/quotes2.py <dir>`: the same after KIT-15: a passage is a part of `PLAN.md`, of one of the two mail files of the afternoon of Dec 2, 2026, or a name the template quotes; a passage of the afternoon must stand on a line that names the file and the time.
- `python3 tools/rules.py <dir>`: where the kit cites each house rule and each rule of the quality bar.
- `python3 tools/kit15.py <dir>`: one test for each point A to N of Partner's check, each answer, P, Q, R, and rulings KIT-16, KIT-17 and KIT-18.
- `python3 tools/kit19.py <dir>`: the tests of rulings KIT-19, KIT-20, KIT-21 and KIT-23.
- `python3 tools/newnum.py <dir> <older dir>`: every number in a changed line that the nearest older line does not hold.
- `python3 tools/tmplnew.py <older kc print> <newer kc print> <dir>`: the lines of the template that changed between two prints of `kc.py`.
- `python3 tools/sent.py <dir> <regex> [<regex to exclude>]`: every sentence of the kit that matches, with file and line.
- `python3 tools/inside.py <file.md> ...`: the names a kit line gives inside a repo file, each looked up in that file.
- `python3 tools/ids.py <file.md> ...`: every picture id in a kit file, against the keys of the approved set.
- `bash tools/merge.sh`: laid the five writers' `out/` folders together as `merged/`.

## Paths of the planning machine that the scripts read

- `/tmp/dk_integrate`: the project repo, read with git show and git grep at commit 5cf695e2. In the repo the same files stand at that commit.
- `PLAN.md` beside `tools/` (not in this record) and `/tmp/plan_5cf695e2/PLAN.md`: `PLAN.md` of the repo at 5cf695e2. The plan copy `/tmp/plan_5cf695e2/` is `PLAN.md`, `README.md` and `game-plan/` of the repo at commit 5cf695e2.
- `/tmp/dk_tree.txt`: the print of git ls-tree -r --name-only 5cf695e2.
- `/home/user/workspace/studio-workflow/`: the `studio-workflow` repo, at commit f3d58b2 for the first check and at 7921650 for CHECK-2 (`kit-template/`, `shared/openers.md`, `HOUSE-RULES.md`, `shared/quality-bar.md`).
- `/home/user/workspace/dk_decisions/round7/lead/kit/KIT-BRIEF.md`: the brief the writers worked from.
- `/home/user/workspace/dk_decisions/round7/lead/mail/p196/`: `HIS-DEC2-AFTERNOON.txt` and `PARTNER-KIT-CHECK.answer.txt` (in the repo under `research/round7/lead/mail/p196/`), and the rulings `KIT-<n>.sent.txt`.
- `/home/user/workspace/dk_decisions/round7/lead/music/MUSIC-PLAN.partner-v2.md`: the Music Plan (`game-plan/sound/MUSIC-PLAN.md` in the repo).
- `/home/user/workspace/dk_decisions/round7/sound_plan_writer/lay/game-plan/SOUND.md`: the sound plan as it is laid (`game-plan/SOUND.md` in the repo).
- `/home/user/workspace/dk_decisions/round7/approved_set_compiler/keys.json`: the keys of the approved set (`references/approved/keys.json` in the repo).
- `/home/user/workspace/dk_decisions/round7/<writer>/out/`: the writers' files, which are the kit in the repo.
- `snap/pre19/AGENTS.md` beside `tools/` (not in this record): `AGENTS.md` as it stood before KIT-19; `kit19.py` reads its line 99.

## Not in this record

The copies of the writers' files that each run read, the sixteen files laid together, the copy of `PLAN.md`, the copies of the approved set and the list of its ids, a copy of the config without its keys, and my three prints of `verify.py` (each byte for byte the compiler's `VERIFY.txt`). The sheets name them under `kit_checker/snap/`, `kit_checker/merged/`, `kit_checker/approved/`, `kit_checker/notes/` and `kit_checker/runs/verify-mine*.txt`; those paths are of the planning machine.
