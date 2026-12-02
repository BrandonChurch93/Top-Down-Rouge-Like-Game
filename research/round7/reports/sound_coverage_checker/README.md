# The record of sound_coverage_checker (checker two of the sound plan, Dec 2, 2026)

This folder is laid at `research/round7/reports/sound_coverage_checker/`. It holds what I wrote while checking the sound list of Dusk Knight from the side of the plan: the sheet, the lists the sheet names, the scripts that made them, and the mails I sent. It holds no copy of a file of the writer, of the plan or of the sound list. No ElevenLabs call was made and no credit was spent.

## The sheets

- `CHECK.md`: the sheet: what was checked, the counts, what stands (SOUND.md 11.2 point 14 cites its section 4)
- `CHECK-first-pass.md`: the sheet as it stood after the first pass (12:22 PM)
- `CHECK-second-pass.md`: the sheet as it stood after the second pass (12:33 PM)
- `CHECK-third-pass.md`: the sheet as it stood at 1:19 PM

## The lists (tab separated, UTF-8, one header row)

The build that is laid is the build of 1:55 PM, SOUND.md sha256 8194738bd6c09f8c6e6d8bc3db07b45313094723f380a44f80573fd0b5f21348 (measured by this script on my copy `last5/SOUND.md`). By the ruling SND-23 it got one test only, `only_lines.tsv`: it differs from the build of 1:34 PM (SOUND.md sha256 40d8c109c2f1d8e4ddcaeb42729b4f61e16d5798279d502ae9722f0308dde9a0) in the lines the writer names and in no other. Every other list below was made on the build of 1:34 PM; `cues.tsv`, `coverage.tsv` and `music.tsv` are byte-equal in the two builds (CHECK.md, O7).

- `plan_side.tsv`: check 1: every thing of my plan-side list and what the map answers it with
- `boss_attacks.tsv`: check 1: the 192 attacks of the 48 boss cards, tell and strike
- `kinds.tsv`: check 2: the kinds of sound a game of this sort has, the claim of practice, the plan line, the sound
- `sample.tsv`: check 3: the fixed sample of rows that were read
- `read.tsv`: check 3: my verdict on each row read
- `flags.tsv`: check 3: the pattern flags over every row of cues.tsv (SOUND.md 11.2 point 12 cites it)
- `tiers.tsv`: check 4: the rows listed for the lead to rule on
- `stated.tsv`: check 5: the STATED passages of SOUND.md 4.1 and 5 against the place they name
- `proposals.tsv`: check 5: the tests of the rules of section 5
- `rulings.tsv`: the ruling of Project Planner of 12:40 PM, points A to D, tested
- `plan_delta.tsv`: ruling SND-17: my things, the old trial copy of the plan against the commit 5cf695e2
- `text_keys.tsv`: ruling SND-17: the text keys new, gone or changed at the commit, and whether the map names them
- `packs.tsv`: ruling SND-17: the 56 things of PACKS.md sections 3 to 8 and their answer on the map
- `linecites.tsv`: ruling SND-17: every line cite of coverage.tsv, tested on the plan at the commit
- `snd19.tsv`: the rulings SND-17 to SND-19, tested
- `snd21.tsv`: the rulings SND-21 and SND-22, tested
- `bdiff.tsv`: the build of 1:34 PM against the build of 1:28 PM
- `lay.tsv`: the file list of the lay of the sound plan
- `lay_names.tsv`: every file name SOUND.md gives in code marks, and where it stands
- `lay_stale.tsv`: what the repo at 5cf695e2 already holds in the record folder of the writer, against the lay
- `only_lines.tsv`: the one test of the build of 1:55 PM (ruling SND-23): the lines of SOUND.md that differ from the build of 1:34 PM, and whether the writer named each
- `counts_by_build.tsv`: the table of counts of CHECK.md section 2, one column a build
- `read_first.tsv`: state of read.py: the hashes of the rows read at the first reading
- `read_seen.tsv`: state of read.py: the hashes of every row I have read
- `reading_hashes.tsv`: state of read.py: the hashes of the rows as they stood in the builds of 12:21 PM, 12:49 PM and 1:28 PM
- `things_1249_hashes.txt`: state of snd21.py: short hashes of the names of the things of the map of the build of 12:49 PM

## The scripts and their commands

Python 3, no package beyond the standard library. Run them from this folder. `<build>` is a folder that holds `SOUND.md`, `cues.tsv`, `coverage.tsv` and `music.tsv` side by side (in the repo: `game-plan/SOUND.md` with the files of `game-plan/sound/` copied beside it); `<outdir>` is where the lists are written. No script of the writer is run or copied, and no script makes a call.

- `lib.py`: shared helpers; names the plan copy
- `plan_things.py`: check 1: the things of the plan, from its catalogues. Imported by the others, not run
- `plan_things_hand.py`: check 1: the things I listed by hand from the screens and the systems. Imported by the others, not run
- `plan_side.py`: check 1. Command: `python3 plan_side.py <build> <outdir>`
- `boss_attacks.py`: check 1, the boss cards. Command: `python3 boss_attacks.py <build> <outdir>`
- `kinds_hand.py`: check 2: my list of kinds, with the claim of practice of each. Imported by the others, not run
- `kinds.py`: check 2. Command: `python3 kinds.py <build> <outdir>`
- `sample.py`: check 3: the fixed sample. Command: `python3 sample.py <build> <outdir>`
- `verdicts_hand.py`: check 3: my verdicts of the first reading (11:53 AM build). Imported by the others, not run
- `verdicts_last.py`: check 3: my verdicts of the second reading (12:21 PM build). Imported by the others, not run
- `verdicts_last2.py`: check 3: my verdicts of the third reading (12:49 PM build). Imported by the others, not run
- `verdicts_last3.py`: check 3: my verdicts of the fourth reading (1:28 PM build). Imported by the others, not run
- `read.py`: check 3: puts the verdicts on the sample; `mark` records what was read. Command: `python3 read.py <build> <outdir> [mark]`
- `rd.py`: check 3: prints rows of cues.tsv for reading, bounded. Command: `python3 rd.py <build> <id> ...`
- `show.py`: prints rows of a list, bounded. Command: `python3 show.py <file> ...`
- `desc_flags.py`: check 3: the pattern flags. Command: `python3 desc_flags.py <build> <outdir>`
- `tiers.py`: check 4. Command: `python3 tiers.py <build> <outdir>`
- `stated.py`: check 5: the STATED passages. Command: `python3 stated.py <build> <outdir>`
- `proposals.py`: check 5: the rules. Command: `python3 proposals.py <build> <outdir>`
- `rulings.py`: the ruling of 12:40 PM. Command: `python3 rulings.py <build> <outdir>`
- `pdiff.py`: one plan file, the old trial copy against the commit. Command: `python3 pdiff.py <path under the plan> [width]`
- `plan_delta.py`: ruling SND-17. Command: `python3 plan_delta.py <build> <outdir>`
- `packs_check.py`: ruling SND-17, PACKS.md. Command: `python3 packs_check.py <build> <outdir>`
- `linecites.py`: ruling SND-17, the line cites of the map. Command: `python3 linecites.py <build> <outdir>`
- `snd19.py`: rulings SND-17 to SND-19. Command: `python3 snd19.py <build> <outdir>`
- `snd21.py`: rulings SND-21 and SND-22. Command: `python3 snd21.py <build> <outdir> [the build before]`
- `runall.sh`: all of the above that take one build. Command: `./runall.sh <build> <outdir> [lines to print of each]`
- `bdiff.py`: one build against the build before. Command: `python3 bdiff.py <older build> <newer build> <outdir>`
- `only_lines.py`: one test: SOUND.md of two builds differs in the lines named and in no other (ruling SND-23). Command: `python3 only_lines.py <older build> <newer build> <outdir> <line> ...`
- `lay_check.py`: the file list of the lay. Command: `python3 lay_check.py <copy of the lay> <build> <outdir>`
- `counts.py`: the counts of the sheet, from the lists of one outdir. Imported by the others, not run
- `check_md.py`: writes CHECK.md. Command: `python3 check_md.py "<label>=<outdir>=<build>" ... ["after:<label>=<outdir>=<build>=<older build>=<line>,<line>"]`
- `make_record.py`: makes this folder. Command: `python3 make_record.py <outdir of the last build run in full> "<label>=<outdir>=<build>" ... ["after:<label>=<outdir>=<build>"]`

## The paths of this machine that the scripts read

- The plan: `plan_5cf695e2/` beside the scripts, or the path in the variable `DK_PLAN` (`lib.py`). It is a copy of `/tmp/plan_5cf695e2/`, which is `PLAN.md`, `README.md` and `game-plan/` of the repo at commit 5cf695e2.
- The older trial copy of the plan, `/tmp/lead_cite/tree/` (or `DK_OLD`): read by `pdiff.py`, `plan_delta.py` and `linecites.py` alone, to say what moved between that copy and the commit.
- My copies of the builds of the writer, `snap/`, `last/`, `last2/`, `last3/`, `last4/`, `last5/`, and of its lay, `last4_lay/`, `last5_lay/`, in `/home/user/workspace/dk_decisions/round7/sound_coverage_checker/`. They are not laid. `read.py` and `snd21.py` fall back to `reading_hashes.tsv` and `things_1249_hashes.txt` where the copies are absent; the byte-equal tests of `snd21.py` and `bdiff.py` need the build before.
- `/tmp/dk_integrate`, the repo: read only, by `git cat-file -e` and `git ls-tree` in `lay_check.py`.
- `/home/user/workspace/dk_decisions/round7/`, the folders of the helpers: `stated.py` reads `sound_practice_researcher/PRACTICE.md` there, and `lay_check.py` looks there for a file SOUND.md names.

## The mails

`mails/`: mails I sent to the writer and to Project Planner, as sent, those I kept as files (delta1.txt, delta2.txt, root1.txt, root2.txt, root3.txt, root5.txt, root6.txt, root8.txt, writer3.txt, writer4.txt, writer5.txt, writer6.txt). The first line of each gives the time. The faults mailed in the first two passes are told in `CHECK-first-pass.md` and `CHECK-second-pass.md`.
