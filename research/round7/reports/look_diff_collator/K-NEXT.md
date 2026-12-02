# K record: where it stands and what comes next

Written by the look DIFF collator at 9:29 PM MT, Tue Dec 1, 2026 (clock read).

## Stands

- The first K record is on main: commit 224b12a0a46a2628e2ea2f03001c6d1cb43ff175 (STATED by Project Planner, his mail of 9:12 PM MT). It is `research/round7/compose/k-measure/`.
- `K-MEASURE.md` there has the hash stamped on its `Commit:` line, with no rerun: md5 04a7a6dd86da62e587668a5809b3ff98 (MEASURED here, 9:14 PM MT). The script in that folder is the committed one, md5 19995ebae4dcee04f52a64b59313d0e1.
- Do not run the first record again: round 3 jobs write over round 2's sets in `out/` (MEASURED here: 6 sets written again after the last receipt at 8:58 PM MT, 26 at 9:28 PM MT).

## Ready for the second record (after round 3, on the lead's minute)

- `k_measure_work/k_measure.py` in this folder is ahead of the committed script. New: `--lays <folder>` and `--lay-tool <path of lay.py>`.
- It calls `lay.py` (the tool builder's, read only) once per lay a case names, reads each `.lay.json`, and writes `k_lays.tsv` (one line per lay: SHA-256, pixel format, size, the Way 3 control, run, grain and recipe, the tool's own hashes, the matched case), `k_lay_seams.tsv` (every seam as the tool gives it), fills the two waiting fields of `k_seams.tsv` and the last column of `k_measure.tsv`, keeps in `lays/` the lays of the cases that have a cut, and cuts the first fold of the widest use of each piece from the lay itself.
- With `--lays` the three proofs on the composed picture are not made: no figure is taken from a lossy picture.
- A file in the lays folder written by another `lay.py` or `compose.py` than lie beside `--lay-tool` is made again.
- Trial on round 2's set at 9:29 PM MT, outside the record (MEASURED here): 495 lays, 415 with a map and 80 of kind `piece` with none, each the same to the pixel on the tool's second lay; 3,146 of 3,146 join and mirror lines of the arithmetic have a seam of the tool at the same place; 6 of them are `way` 1 folds, where the tool names the join half a px on and the lay shows the middle of the column as the axis; 16 are fades of `unit_run()`, given by the tool in px of its strip.
- MEASURED here at 9:07 PM MT: all 415 plate and frame lays of the first record's cases are the same pixel for pixel from the snapshot's `compose.py` and `parts.json` and from release 5's.

## Open

- The run id, ruled by Project Planner at 9:34 PM MT (STATED, his mail): per lay, the row key of its first case, the stem of the tool's files and the round's snapshot epoch; together they name the run. The work copy gives the first two; the snapshot epoch (`snapshot_epoch` in the round's folder) is still to be added to `k_lays.tsv`.
- The `.lay.json` names the kit picture by `repo_path` and also by its path on this machine. It is the tool builder's file. Project Planner, 9:34 PM MT (STATED): told to the tool builder; the machine path leaves `.lay.json` before release 5 goes live.
- Still on the lead's word: remove the old `dk_compose/list/k_measure/`; STAND-INS Part 2.

## The sliver count (9:39 PM MT)

- `slivers.py` in this folder makes `research/round7/lead/mail/p193/SLIVERS.md` and `slivers.tsv` here, from the round's layout files and the measures files. Asked by Project Planner at 9:31 PM MT; mailed at 9:39 PM MT.

## Sliver count, state at 10:20 PM MT, Tue Dec 1 (clock read)

- `slivers.py` is mended for the lead's (1) to (4) of 9:58 PM MT, and further: the letters are placed as the browser places them (rise and fall of the face in whole px, the upper half of the lead rounded down). `slivers_placing_check.py` checks that against pictures and writes `slivers_placing_check.txt`, which the page quotes.
- Tried on round 2: `SLIVERS-r2-mended.md` and `slivers_r2_mended.tsv` in this folder. Round 2's first page `lead/mail/p193/SLIVERS.md` stays as sent to the writers.
- Mailed to the lead in the mail headed 10:20 PM MT. Owed at round 3's minute: the count on `lead/farm/r3`, page `lead/mail/p193/SLIVERS-r3.md`, tsv `slivers_r3.tsv`, the `FOOT ROSE` count; run the placing check again first if `out/` is drawn again.

## Sliver count, state at 10:37 PM MT, Tue Dec 1 (clock read)

- The lead measured the placing in the tool's browser (his mail of 10:31 PM MT; `research/round7/lead/capplace/`): the top of each line is rounded to a whole unit of the page before the rise is added. `slivers.py` now places by it (`baseline_on_page`), and `slivers_placing_check.py` tries three placings on the same lot of 500 sets and names the texts still off by more than one device px in `slivers_placing_check_off.tsv`.
- Round 2 counted again: `SLIVERS-r2-mended.md`, `slivers_r2_mended.tsv`. Mailed in the mail headed 10:37 PM MT.
- The lead's word: keep this reader; the library builds the same line from the layouts, and round 3 is counted by both. Owed at round 3's minute as before.

## 11:28 PM MT, Tue Dec 1, 2026 (clock read): the answers to the cutter's questions are prepared, tried on round 2, not delivered

Order: Project Planner, 11:07 PM MT, Dec 1, 2026. Owed after round 3's layouts are received: the second K record with `K-ANSWERS-KBA55.md` beside it, and the sliver recount.

- The work copy `k_measure_work/k_measure.py` (1,849 lines, md5 152d8a694ead1546b249eb74d837c479, not deployed) now writes `K-ANSWERS-KBA55.md` and `k_holders.tsv` with the record. New in it: `pill.dark.pill` among the pieces of K30 (for the fifth question); a lay for every draw that ties at a bound and for every longest rail, with the lay key as the last column of `k_ties.tsv`; `--keep-lays cuts|all`; `--lay-jobs` (the calls of `lay.py` dealt out to 3 processes).
- Trial on round 2 (MEASURED 11:19 to 11:27 PM MT, written to scratch and removed): 935 lays, 536 of a case and 399 of a draw that ties with no case; 825 hold laid px and 110 are of kind `piece`, of which the tool makes no lay; 919 calls took 228 s; all the lays with their files weigh 54.2 MB in scratch; the page has 407 lines and the lint finds nothing.
- The trial read 3,768 measures files and 56 layouts by boxes alone, where the first record read 3,818 and 6: sets in `out/` were written again since. Round 3 binds its own.
- Not measures, for Project Planner: which endpoint should count (4); whether the 10 layouts not bound belong in the bounds (1; MEASURED: none of them would move a bound of a K piece on round 2); whether every lay is kept whole in the record (54 MB) or only those of the cases with a cut (7 MB), the rest by call and SHA-256.
- The tool builder (11:18 PM MT): lays made by an earlier `lay.py` hold a machine path and are made again after the move-in. The binder makes a lay again wherever the SHA-256 of `lay.py` or `compose.py` in its `.lay.json` is not that of the tool called, so this needs no step of mine. MEASURED 11:24 PM MT: 4 files in scratch still hold a machine path; no lay of the trial names them.
- At round 3's minute: as the section above says (sliver recount first, then the record on the lead's word, then the old `list/k_measure/`, STAND-INS Part 2).

## 11:34 PM MT, Tue Dec 1, 2026 (clock read): the lead's rulings of 11:30 PM MT are in the work copy

PROPOSALS of Project Planner (his mail of 11:30 PM MT, Dec 1, 2026), now in `k_measure_work/k_measure.py` (1873 lines, md5 bf435d3452be79ffb810537f4728f9e7, not deployed):

- (a) Kept whole: the lays of the cases with a cut, and the lays of the draws that tie at a bound of such a case where the SHA-256 of their RGBA bytes is that of no lay kept. I read a tie as a draw on the lines of `k_ties.tsv` under the row key and bound of the case that has the cut. Trial on round 2 (MEASURED 11:34 PM MT, in scratch, removed): 89 lays of cases (6.2 MB; 20 of kind `piece`, no lay exists) and 63 of ties (3.6 MB); under his 15 MB. Over 15 MB on round 3: tell him first.
- (b) The 10 layouts not bound do not belong; the universe is round 3's set as received. The MEASURED line that none would move a bound stays.
- (c) The endpoint that counts is the one his composer cuts at. The socket of the evolved frame: the tool builder finds none (his mail of 11:32 PM MT, kept as `_mail/tool_builder-1132pm-dec1-evolved-socket.txt` and copied into answer 4).
- Round 3 was not in at this minute (`research/round7/lead/farm/` holds `r1` and `r2`).

## State at 2:02 AM MT, Wed Dec 2, 2026 (clock read)

- Round 3 received whole (Project Planner, 1:52 AM MT, Dec 2). Three things owed, all three done and mailed.
- Sliver count on round 3: `research/round7/lead/mail/p193/SLIVERS-r3.md`, md5 53d48bca5a9964804449c24a3e277d94; 10 slivers at first places (MEASURED). Project Planner, 1:58 AM MT: four stand by the library's `HALF_PX`, six are real and are item 15 of stamp 24; `slivers.py` is to run again on a folder of layouts and measures that he or the library builder names.
- Second K record and `K-ANSWERS-KBA55.md`: written to `research/round7/compose/k-measure/` at 2:01 AM MT by the work copy (`k_measure_work/k_measure.py`, md5 1102b857d97de66355ce81c959bb6ee2, the same bytes as the one in the record). Not committed; Project Planner pushes. Made again by `k_record_r3.sh` in this folder (its two arguments: the out folder and the folder of the script).
- Mends of this hour in the work copy: the universe line for a round where no layout stands twice; round 2's ten layouts not bound are set against the bounds of the first record (`first_record/k_measure.tsv`, taken from commit 224b12a, md5 46ea947fa27fa916c4c3f582501bd758; option `--first-record`); the head no longer speaks of three proofs or of 3,774 where the lays and the round's own set are read.
- Scratch: the lays stay in the scratch folder `lay/` (65 MB) until Project Planner says the record is committed, so a second run makes no call; the trial folder is removed.
- Still waiting on his word: removal of the old `dk_compose/list/k_measure/`, and STAND-INS Part 2 (`make_standins.py --part2`).

## State at 2:06 AM MT, Wed Dec 2, 2026 (clock read)

- Project Planner, 2:05 AM MT: the second K record is on main, commit c48d04576347d6894879f053790d72595a2ba8e2 (STATED by him), in place of the first at the same path.
- On his word the old `dk_compose/list/k_measure/` (13 MB) is deleted. MEASURED before the deletion: the tool builder's `proof/check_lay.py` names `list/k_measure/k_measure.tsv` as the default of its `--tsv`; it is not mine to change; told to Project Planner.
- STAND-INS Part 2: not yet (his word); it is built once, after round 4, on round 4's set.
- Next, in his order: `slivers.py` on stamp 24's scratch layouts when the library builder names them; when round 4 is received, the third K record on round 4's set by the same script (`k_record_r3.sh` shows the call; the round, the snapshot words and a scratch folder for the lays change), and the sliver count on it.
- The scratch folder is removed; the lays are made again by their calls (919 calls took 228 s with 3 processes on round 2). The two lists behind the 415 line are kept in `first_record/` (`lay_r5.tsv`, `lay_snapshot.tsv`).

## 3:29 AM MT, Wed Dec 2, 2026 (clock read): the mends of the second K record after c48d0457

Order: Project Planner, his mail of 3:10 AM MT, Dec 2, 2026 (points 1 to 3). Nothing committed; the lead pushes.

- The record `research/round7/compose/k-measure/` is mended in place by `k_mend_c48d0457.py` (this folder). It reads the texts and tables from the commit itself, so it gives the same files however often it runs. MEASURED: 566 files now; 470 are the commit's byte for byte, 10 changed, 86 added, none gone. The list with SHA-256 before and after: `K-CHANGES-c48d0457.tsv` (this folder).
- (a) The count. MEASURED on `k_measure.tsv` and `k_lays.tsv` of the commit: 85 lays of cases that have a cut, 4 of cases chosen for a cut that have none. The same as the cutter's.
- (b) The five cuts of a fold saved again with `exact`: 49, 49, 49, 49 and 98 px differed from the parent, all clear in both, now 0. The other six give the commit's bytes back and are not changed. New table `k_fold_cuts.tsv`, 11 lines.
- (c) Line 58: the row field is no baseline; the lead's PROPOSAL on the baseline stands there in his words. His words `the lay with the grain left out` are NOT copied: MEASURED on `k_lays.tsv`, 27 of 27 row fields have the px size of their run and 0 that of their lay. The line gives the words of `lay.py` instead. Told to the lead.
- The 17 lays: made with the frozen release 5 (`dk_compose_release/compose/lay.py`, with the live `parts` folder, whose `parts.json` has the SHA-256 the record states), 17 of 17 repeat all 14 bound fields; kept whole in `lays/` (85 files, 3.8 MB). MEASURED after the mend: all 27 lays of a run laid the third way are kept, and every file named on a line of `k_lays.tsv` has the SHA-256 of its line (140 lays, 27 row fields, 27 runs, 27 grains).
- The same 17 made with the tool builder's scratch mended `lay.py` (his word of 3:12 AM MT): MEASURED 17 of 17 repeat the 11 fields of raster, grain and kit picture; the three tool SHA-256 differ (`compose.py` b71759ab5eac7303788bdf8c97dcf0259b28b4ee218e5d41a0e741ec5879b064, `lay.py` 3d7dc4b2be987ff7630f02090d136781640b37ca334d63bc5bfd554fc9e54a4c, `parts.json` 02648a39455904444f4d1d5ea80b1fa48d9915af56e754e21d811871253e9aa2); from the plain call their `.lay.json` holds no `cases`. That set is deleted (disk); it is made again in under a minute.
- Why no new run on `out/`: MEASURED, 26 sets with the mark of round 3 have been written again since the round's last receipt. Two trial runs of the mended `k_measure.py` on round 3 (scratch, deleted): lines 12 and 58 of `K-MEASURE.md`, line 46 of the answers, `k_fold_cuts.tsv`, and every file of `cuts/`, `lays/` and `rasters/` came out as the mended record has them; `k_measure.tsv` differed in 288 lines and `k_ties.tsv` in 279, which is the 26 sets.
- For the third record: the lead packed round 2's layouts (`research/round7/lead/farm/r2/layouts_r2.tar.gz`) near 3:27 AM MT; the script then drops its lines on round 2 without a word. Mend before the third record: say that the folder is packed and not read, and point to the record at c48d0457.
- The work copy `k_measure_work/k_measure.py` is the script in the record (SHA-256 d06c22e618177e6b4374dc9667269e26bbfe2c2e3d60ccd321b68791f69d827f). New: `--keep-also`, `--keep-also-why`, `k_fold_cuts.tsv`.
- Scratch kept: `r5_17`, the commit's script, `make17.py`, `bind17.py`, `full3.sh`. Next: wait for round 4 (points 4 to 7).

## Ready for round 4 (3:43 AM MT, Wed Dec 2, 2026, clock read)

- Point 5, uneven gaps: `uneven_gaps.py` (reads layouts alone). Tried on round 3; the trial output is deleted.
- Point 6, STAND-INS Part 2: `make_standins.py --part2 build` calls `standins_part2.py` beside it. Tried in scratch on the files as they stood: 49 `RULES.md`, 191 stand-in lines, 227 open points, 182 K rows (106 not covered by the word tests). Nothing written to the list yet; it is built once, after round 4.
- Point 7, the third K record: `k_measure_work/k_measure.py` has `--release` and says that round 2 is not read. The call that makes a lay hold `cases` waits for the tool builder's answer (asked 3:32 AM MT).
- `make_standins.py` mended: a commit subject with a semicolon in it broke the line of landing commits.

## The third K record stands (7:34 AM MT, Wed Dec 2, 2026, clock read)

- `research/round7/compose/k-measure/`: round 4 (epoch 1796215738), lays by `lay.py` of release 6a with `--layout`, `--element`, `--layout-as`. Made again by `k_record_r4.sh` (out folder, script folder, scratch folder of the lays, and as a fourth the stems for `--keep-also`). Not committed; the lead pushes.
- MEASURED: 515 files, 97 MB; `k_measure.tsv` 1476 lines, 1440 cases; 966 lays, 966 calls exit 0 (run of 7:20 to 7:29 AM MT); `cases` holds a draw in 852 lays and is empty in 114, all of kind `piece`; 577 lays bound by their first case, 389 by a tie; 93 cuts, 4 not made.
- New in the work copy: `--record-is`, `--mended-second`, `--mended-second-as`, `--lays-made`; the head names the mended second record by `K-CHANGES-c48d0457.tsv`.
- Open with the lead: the 17 other lays of a run laid the third way (4.0 MB) are not kept; with them `lays/` is over his 15 MB. Their stems stand in `k_third_way_17_stems.txt` here.
- The mended second record no longer stands at the path; its 96 changed and added files are in `mended_second_c48d0457.tar` here, each with the SHA-256 the changes list states.
- Also this hour: `SLIVERS-r4.md` headed with the foot rule of P2C-194 (b) and its columns (`slivers.py --foot-rule`); `STAND-INS.md` made again with one shared line for `panel.gold` (`STANDINS-shared-lines.md`).
- Owed at the close, one mail: the 4 lines that say not landed where Part 1 says landed, each with its writer and its picture.

## After the lead's mail of 7:41 AM MT (7:49 AM MT, Wed Dec 2, 2026, clock read)

- The 17 are kept: the record is made again at 7:44 AM MT, 600 files, 103.8 MB by bytes, `lays/` 16.1 MB. New flags in the work copy: `--mended-second-tar`, `--mended-second-tar-as`, `--mended-second-tar-why`. The head of `K-MEASURE.md` now says in plain words: 114 lays of kind `piece` hold no case, 389 lays are bound by a tie; and where the tar of the mended second record stands (96 of 96 files hashed against the changes list).
- `make_standins.py`, ready for the close run, NOT run on the list: the head note is counted from the round's `SNAPSHOT.txt` and the `made` lines of `parts.json` (which landing: UNKNOWN, no landing is named there); `earlier piece` reads `the tool's part`; the pass `code_marks` writes double quotation marks as code marks (flag `--keep-quotes` switches it off). Tested to scratch: 154 pairs to code marks, 10 to single marks, 6 open marks of cut words, none left.
- The list waits for the lead's close word (Title by 8:10 AM MT, Level up after 9:00 AM MT). Then: one run, its md5, and the close mail (the 4 lines, `panel.gold` carried).
- 7:55 AM MT, Wed Dec 2, 2026 (clock read), after the lead's mail of 7:53 AM MT: the third record is taken; `the tool's part` stands; the marks of Part 2 are turned too. `make_standins.py` reads the lead's `research/round7/lead/farm/r4/KIT-AT-ROUND4.md` for the head note and for Sources (his figures copied, no file compared here). Told the lead: Part 2 reads 34 lines of the Title writer and 37 of the Level up writer, so one run after the Level up writer is my recommendation. The list is still the one of 7:22 AM MT (md5 95939527fa73db8283a6dce461754e11).

## The close (9:04 AM MT, Wed Dec 2, 2026, clock read)

- On the lead's close word of 9:02 AM MT the list was run once: `research/round7/compose/STAND-INS.md` md5 2755fb6d9affe999914d0c7502cd5113, 1,004 lines (head 10, Part 1 226, Part 2 768); no double quotation mark in it. The mail went to the lead and to the ruling drafter (`_mail/out_close.txt`). The list is not to be touched again unless the lead writes.
- `NOT-LANDED-4.md` here: the 4 lines that say not landed where Part 1 says landed, each with its writer and a picture of round 4.
- Still in scratch: `lay4/` (71 MB) and `r5_17/`, until the lead says the record is pushed; then delete them and note it in `research/round7/lead/DISK-NOTES.md`.
- 9:16 AM MT, Wed Dec 2, 2026 (clock read): on the lead's word of 9:15 AM MT the list was run once more, after the Level up and Land view writers corrected their cells (settled by the lead, his mail of 9:14 AM MT): md5 682d792b1a1b4a1fc083715df756eb85, 996 lines (head 10, Part 1 226, Part 2 760), 186 writers' stand-in lines, 0 lines in the section of lines that say not landed where Part 1 says landed. Mailed to the lead and the ruling drafter (`_mail/out_close2.txt`). The list is not to be touched again unless the lead writes.
