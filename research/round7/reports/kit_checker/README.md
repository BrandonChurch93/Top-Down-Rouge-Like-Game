# Record of kit_checker

kit_checker checked the build kit of Dusk Knight on Dec 2, 2026 (Mountain Time), before Project Planner laid it, again after rulings KIT-15 to KIT-23, a third time after ruling KIT-24 (the mends of Partner's second check), as KIT-25 asked, a fourth time after ruling KIT-26 (three mends on the remarks of CHECK-3), as KIT-27 asked, and a fifth time after rulings KIT-28 and KIT-30 (one paragraph and one sentence of the shared facts file left out of the copy in the public repo), as KIT-31 asked. It wrote no kit file and mended none. The results are `CHECK.md` (the first check), `CHECK-2.md` (after the rulings), `CHECK-3.md` (after KIT-24), `CHECK-4.md` (after KIT-26) and `CHECK-5.md` (after KIT-28 and KIT-30).

No file of this record holds a word of that paragraph past its first four words, a word of that sentence past its first three words and the colon, or a figure of either. Those first words stand here only inside the sentences of the rulings, in counts, and in the two scripts that count them.

## The files

- `CHECK.md`: the whole kit at the first check. Counts by check 1 to 10, the house rules rule by rule, what stood open and whose.
- `CHECK-2.md`: the whole kit after rulings KIT-15 to KIT-23: the open faults, what ran, ruling by ruling, the faults found and mended, and what the lead lays with the kit.
- `CHECK-3.md`: the whole kit after ruling KIT-24: the faults (0), the sha256 of the sixteen files, points 1 to 7 of the ruling one by one, the remarks left to the lead, what is to lay with the kit, the tests that changed, and what could not be tested.
- `CHECK-4.md`: the kit after ruling KIT-26: the faults (0), the sha256 of the sixteen files, the three mends test by test, that nothing else differs from the files of CHECK-3, the scripts again, the test that changed, and what could not be tested.
- `CHECK-5.md`: the kit after rulings KIT-28 and KIT-30: the faults (0), the sha256 of the sixteen files, the five places word for word, what was measured in the repo with counts alone, how my scripts treat the two cut pieces, and what could not be tested.
- `CHECK-kit_rules_writer.md`, `CHECK-kit_subject_writer.md`, `CHECK-kit_look_writer.md`, `CHECK-kit_method_writer.md`, `CHECK-kit_order_writer.md`, `CHECK-approved_set_compiler.md`: one sheet a helper. The newest run is on top; the older runs, with every fault and how it was mended, are kept below.
- `notes/cold-read.md`: the notes of the cold read (check 9). `notes/CHECK-3.mail.txt`: the mail of CHECK-3 to Project Planner, as sent. `notes/CHECK-5.draft-after-KIT-28.md`: the draft of CHECK-5 on the state after KIT-28 alone, stopped by KIT-29b and never mailed.
- `runs/`: the prints of the scripts.
  - `<writer>-<n>.txt`: `kc.py` on that writer's files at run n. `rules-2-cross.txt`: `cross.py` on the rules writer's files alone.
  - `merged-<n>-<script>.txt`: that script on the sixteen files together at run n (1 to 4 the first check; 5 and 6 after KIT-15 to KIT-18; 7 after KIT-19; 8 after KIT-20; 9 after KIT-21; 10 after KIT-22 and 11 after KIT-23, the short scripts alone; 12 is CHECK-3, after KIT-24; 13 is CHECK-4, after KIT-26; 14 is the state after KIT-28 alone, stopped and not reported; 15 is CHECK-5, after KIT-30). `merged-12-kc.txt` is the largest file of the record. `merged-6-quotes.txt` is the print of `quotes2.py`.
  - `merged-<n>-sha256.txt`: the sha256 of the sixteen files as read; `merged-<n>-sha256-mailed.txt`: the values the writers mailed, typed from their mails.
  - `merged-<n>-newnumbers.txt`, `merged-<n>-template-new.txt`: the prints of `newnum.py` and `tmplnew.py`.
  - `merged-12-kit24.txt`, `merged-12-kit25.txt`, `merged-12-changed.txt`: the prints of `kit24.py`, `kit25.py` and `chg.py`.
  - `merged-12-confirm.txt`, `merged-12-licence.txt`, `merged-12-workingcopy.txt`: prints of `sent.py`, the sentences on confirming, on licences and on the working copy, read by hand. `merged-12-config-keys.txt`: the leaves of the config that changed with KIT-24, a command typed once.
  - `merged-13-kit26.txt`: the print of `kit26.py` on the mended files; `merged-12-kit26-before.txt`: the same script on the files of CHECK-3, where it counts 16 faults. `merged-13-reviewpage.txt`: a print of `sent.py`, the sentences on a review page, read by hand.
  - `merged-15-kit30.txt`: the print of `kit30.py` on the mended files; `merged-13-kit30-before.txt` and `merged-13-kit28-before.txt`: `kit30.py` and `kit28.py` on the files of CHECK-4, where they count faults; `merged-14-kit28.txt`: `kit28.py` on the state after KIT-28.
  - `merged-14-repo-counts.txt`, `merged-15-repo-counts.txt`, `merged-15-note-counts.txt`: counts and line numbers typed once with git grep -c, grep -c and wc; no line of the shared facts file or of the note is printed. `merged-14-sharedcopy.txt`, `merged-15-sharedcopy.txt`: prints of `sent.py`, the sentences on the copy of the shared rules.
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
- `python3 tools/kit24.py <dir> <dir before>`: the tests of ruling KIT-24, points 1 to 7: the mends M1 to M6 place by place, the old sentences, lines 21 to 32 of `kit/10-KICKOFF.md` against the repo at 1bae1818, his words of 2:03 PM MT, the json files and the tokens, the labels of the mends. `<dir before>` holds the files as they stood before KIT-24.
- `python3 tools/kit25.py <dir>`: the tests that KIT-25 adds: the sixteen files against the repo at 1bae1818, his words of 2:03 PM MT character by character, what the changed lines call his, the mark on MO1-1, the pointers of the changed lines.
- `python3 tools/chg.py <dir> <dir before> [file ...]`: every line changed, added or removed between two folders, printed whole to be read.
- `python3 tools/kit26.py <dir> <dir before>`: the tests of ruling KIT-26: the mends A, B and D word for word, and that nothing else differs from `<dir before>`, the files of CHECK-3.
- `python3 tools/kit30.py <dir> <dir before>`: the tests of rulings KIT-28 and KIT-30, each of the five places as KIT-30 words it, and that nothing else differs from `<dir before>`, the files of CHECK-4. `python3 tools/kit28.py <dir> <dir before>`: the same for the wording of KIT-28 alone (run 14). Neither opens a file of `kit/shared/` or of studio-workflow.
- `python3 tools/newnum.py <dir> <older dir>`: every number in a changed line that the nearest older line does not hold.
- `python3 tools/tmplnew.py <older kc print> <newer kc print> <dir>`: the lines of the template that changed between two prints of `kc.py`.
- `python3 tools/sent.py <dir> <regex> [<regex to exclude>]`: every sentence of the kit that matches, with file and line.
- `python3 tools/inside.py <file.md> ...`: the names a kit line gives inside a repo file, each looked up in that file.
- `python3 tools/ids.py <file.md> ...`: every picture id in a kit file, against the keys of the approved set.
- `bash tools/merge.sh`: laid the five writers' `out/` folders together as `merged/`.

## Paths of the planning machine that the scripts read

- `/tmp/dk_integrate`: the project repo, read with git show and git grep at commit 5cf695e2 (the plan) and, for CHECK-3, with git show and git ls-tree at commit 1bae1818 (the kit as Partner read it the second time). In the repo the same files stand at those commits.
- `PLAN.md` beside `tools/` (not in this record) and `/tmp/plan_5cf695e2/PLAN.md`: `PLAN.md` of the repo at 5cf695e2. The plan copy `/tmp/plan_5cf695e2/` is `PLAN.md`, `README.md` and `game-plan/` of the repo at commit 5cf695e2.
- `/tmp/dk_tree.txt`: the print of git ls-tree -r --name-only 5cf695e2.
- `/home/user/workspace/studio-workflow/`: the `studio-workflow` repo, at commit f3d58b2 for the first check and at 7921650 for CHECK-2 (`kit-template/`, `shared/openers.md`, `HOUSE-RULES.md`, `shared/quality-bar.md`).
- `/home/user/workspace/dk_decisions/round7/lead/kit/KIT-BRIEF.md`: the brief the writers worked from.
- `/home/user/workspace/dk_decisions/round7/lead/mail/p196/`: `HIS-DEC2-AFTERNOON.txt` and `PARTNER-KIT-CHECK.answer.txt` (in the repo under `research/round7/lead/mail/p196/`), and the rulings `KIT-<n>.sent.txt`. The scripts open the first two alone. For CHECK-3 I read by hand `PARTNER-KIT-CHECK-2.answer.txt` and `PARTNER-KM-1.answer.txt` (Partner's second check and its answer of 3:40 PM MT; not in the repo at 1bae1818, to be laid under the same folder), `KIT-24.sent.txt` and `KIT-25.sent.txt`; the patterns of `kit24.py` are typed from them. For CHECK-4 the sentences of `kit26.py` are typed from `KIT-26.sent.txt`, and the script tests that `PARTNER-KM-1.answer.txt` exists there. For CHECK-5 the sentences of `kit28.py` and `kit30.py` are typed from `KIT-28.sent.txt` and `KIT-30.sent.txt`, and the scripts test that `PARTNER-FACTS-PARAGRAPH.note.txt` exists there; no script opens that note.
- `/home/user/workspace/dk_decisions/round7/lead/music/MUSIC-PLAN.partner-v2.md`: the Music Plan (`game-plan/sound/MUSIC-PLAN.md` in the repo).
- `/home/user/workspace/dk_decisions/round7/sound_plan_writer/lay/game-plan/SOUND.md`: the sound plan as it is laid (`game-plan/SOUND.md` in the repo).
- `/home/user/workspace/dk_decisions/round7/approved_set_compiler/keys.json`: the keys of the approved set (`references/approved/keys.json` in the repo).
- `/home/user/workspace/dk_decisions/round7/<writer>/out/`: the writers' files, which are the kit in the repo.
- `snap/pre19/AGENTS.md` beside `tools/` (not in this record): `AGENTS.md` as it stood before KIT-19; `kit19.py` reads its line 99.
- `snap/pre24/` beside `tools/` (not in this record): the sixteen files as they stood before KIT-24, the `<dir before>` of `kit24.py` and `chg.py` in run 12. 14 of them are byte for byte the files of the repo at 1bae1818; `kit/PROGRESS.md` and `config/showcase.json` differ from it in the lines of the tokens `KIT_COMMIT` and `PLAN_COMMIT` alone.
- `snap/pre26/` beside `tools/` (not in this record): the sixteen files as CHECK-3 read them (run 12), the `<dir before>` of `kit26.py`, `chg.py` and `newnum.py` in run 13.
- `snap/pre28/` beside `tools/` (not in this record): the sixteen files as CHECK-4 read them (run 13), the `<dir before>` of `kit28.py`, `kit30.py`, `chg.py` and `newnum.py` in runs 14 and 15.
- `kit15.py` reads `PERPLEXITY-FACTS.md` of studio-workflow and `quotes2.py` reads every md and json file of it. Since CHECK-5 both drop, as they read, the paragraph that begins What his account showed and the sentence that begins Why he upgraded:, so that neither is kept, tested or printed.

## Not in this record

The copies of the writers' files that each run read, the sixteen files laid together, the copy of `PLAN.md`, the copies of the approved set and the list of its ids, a copy of the config without its keys, and my three prints of `verify.py` (each byte for byte the compiler's `VERIFY.txt`). The sheets name them under `kit_checker/snap/`, `kit_checker/merged/`, `kit_checker/approved/`, `kit_checker/notes/` and `kit_checker/runs/verify-mine*.txt`; those paths are of the planning machine.
