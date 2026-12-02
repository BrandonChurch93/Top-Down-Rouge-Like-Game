# Task: the last edits of the plan's sound commit (commit S)

You are a helper of Project Planner (the lead, `/root`) on Brandon Church's game Dusk Knight. You draft exact edits to five files of the repo. You do not commit, you do not push and you do not write into the worktree. You write into your own folder and mail the lead.

## Where things are (read only)

- The repo's worktree: `/tmp/dk_integrate` (at commit f4b345cf). READ ONLY for you. Run no git command that changes it. It is sparse: `references/drafts/` and `references/approved/` are not on disk; list them with `git ls-tree -r --name-only HEAD -- <path>`.
- The sound plan as it will be laid: `/home/user/workspace/dk_decisions/round7/sound_plan_writer/lay/` (`game-plan/SOUND.md` and `game-plan/sound/`). `SOUND.md` is being changed in small ways right now by its writer (the lead's mail `lead/mail/p196/SND-26.sent.txt`; read it, so that you know what will change in sections 1, 5.8 and 7). Section numbers do not change. Cite sections of `SOUND.md`, never its line numbers.
- Brandon's words of this afternoon: `/home/user/workspace/dk_decisions/round7/lead/sound/PLAN-APPEND.md`. This text is appended to `PLAN.md` in the same commit. A quote of Brandon's in your edits must be, word for word, a string that stands inside quotation marks in `PLAN.md` (at the worktree) or in `PLAN-APPEND.md`. A check script tests that.
- The Music Plan as Brandon got it: `/home/user/workspace/dk_decisions/round7/lead/music/MUSIC-PLAN.partner-v2.md` (it will stand in the repo at `game-plan/sound/MUSIC-PLAN.md`).
- The lead's mails of the day, for the times and the decisions: `/home/user/workspace/dk_decisions/round7/lead/mail/p196/` (`SND-*.txt`, `KIT-*.txt`, `PARTNER-*.txt`, `HIS-DEC2-AFTERNOON.txt`).

## Your folder

`/home/user/workspace/dk_decisions/round7/sound_ruling_drafter/`. Write there:

1. `edits.json`: a list of edits, each with `file` (repo path), `old` (exact text now in the file at the worktree, standing exactly once in the file), `new` (the text that replaces it) and `why` (one line). For an insertion, `old` is the text it follows and `new` is that text plus the insertion.
2. `apply_edits.py`: reads `edits.json`, takes a root folder as its argument, checks for each edit that `old` stands exactly once in the file, replaces it, and prints one line for each edit. With `--check` it changes nothing. It stops with exit code 1 at the first edit that does not fit.
3. `LR518.md`: the new row alone, as one line, for the lead to read.
4. `REPORT.md`: what you changed and why; what you were not sure of, each with its two readings; every count you wrote and where it comes from.

Test: copy the five files into a scratch folder of your own, run `apply_edits.py` on it, and run the checks named at the end on the scratch copy.

## The edits

E1. `game-plan/LEAD-RULINGS.md`

- a. Line 1: the title ends `Nov 28 to Dec 1, 2026`; it becomes `Nov 28 to Dec 2, 2026`.
- b. A new row LR518 after the row LR517 (the last line of the file, line 675). One table row of four cells like the rows above it (No., Point, Ruling, Why). It must be under 12,000 characters (LR514: a longer row would have to stand as a file; do not go there). Its content is below.
- c. The head of the last section (lines 602 to 626). The heading of line 602 and the paragraph of line 604 say what the rows are about and through which date: add the sound. Line 606 names the words of Brandon's that rows rest on: add that LR518 rests on his words of Dec 2, 2026, 10:49 AM MT and of the afternoon of Dec 2 (2:00, 2:03 and 2:07 PM MT), whole in `PLAN.md`. The paragraph What Brandon has seen: add what he has seen of the sound: the document `Dusk Knight - Sound list and proposed budget` went to him on Dec 2; at 2:01 PM MT he was answered with the proposed budget and the test in short, after he said the document was too long to read in one sitting; the Music Plan went to him at 2:30 PM MT from Partner (STATED by Partner); he has stated no number. The list The rows by subject: add a bullet for LR518. If a sentence says which ruling is the last one written, make it LR518.

E2. `game-plan/GAME-PLAN-systems.md`, line 784, row D56. It points to `research/round2/sound_asset_list.md`. It must point to `game-plan/SOUND.md` (LR518) and may say that the list of Nov 27 is replaced. Keep the row's shape and the meaning of its other cells.

E3. `game-plan/README.md`: line 70 (the row of `SOUND.md`: add the music list and the copy of the Music Plan, that the music is supplied by him, and the test first; keep it one row); line 86 (LR1 to LR518, and what LR518 is); lines 131, 132 and 143 where they speak of the ElevenLabs number (add: he wants a test first, his words of 2:00 PM MT; the music is supplied by him, his words of 2:03 PM MT; say nothing new on the review stops). Line 11 if it names the last ruling.

E4. `README.md`, the repo's front page. It is out of date in more than the sound: the build kit was laid today in commits 291981f5 and f4b345cf, and the page still says no kit is written.

- a. Line 7, the Stage paragraph. The stage is still (Planning) until the build chat starts. Say what is true now: the plan is finished; the build kit is written and laid (`AGENTS.md`, `kit/`, `config/showcase.json`, and `references/approved/` with the pictures he picked: count them with git ls-tree, and read `references/approved/README.md` with `git show HEAD:references/approved/README.md` for the right words); Partner checked the kit against the house rules on Dec 2, 2026, and the fixes follow in the next commit; no build chat is started; no part of the game is built.
- b. After the bullet of Dec 2, 10:48 and 10:49 AM (line 12), one new bullet for the afternoon of Dec 2: the sound list and the proposed budget went to him; he wants a test first and has stated no number; he supplies the music; the Music Plan went to him at 2:30 PM MT; he will be hands off once the build starts and the build stops only for the review checks that need his eyes. Quote him only with strings from `PLAN-APPEND.md`.
- c. The rulings sentence in the bullet of Nov 29 (LR1 to LR517 becomes LR1 to LR518, with half a sentence on LR518).
- d. The Folders table: the row `references/approved/` (no longer empty), the row `game-plan/` (rulings to LR518, the sound), and new rows for `AGENTS.md` with `kit/` and for `config/`.
- e. The paragraph that begins `The build kit (` and says it is not here yet: replace it by what is true. It is here; it was written from `kit-template/` of `studio-workflow`; `kit/shared/` is a copy of the rules, and `kit/00-README.md` says of which commit.
- f. The last paragraph, on the rules (first read at b005e6f, read again at f3d58b2): add that they were read again on Dec 2, 2026, at commit 7921650. Give a time only if you find it in the lead's files; else no time.

E5. `research/round7/reports/WHAT-IS-HERE.md`: one new section at the end, in the style of the file, for the helpers' folders that come in with this commit: `sound_plan_writer`, `sound_numbers_checker`, `sound_coverage_checker`, and the readers and checkers of the sound. List the folders under `/home/user/workspace/dk_decisions/round7/` whose names hold `sound`, and `music_brief_researcher`; say for each in a few words what it is, from its own README or report. Give no file counts: the lead adds them from the lay script. Say which of these folders have a `record/` folder (only that is laid for some).

E6. Nothing else. If you find another line of the repo that the sound plan makes wrong (search the worktree's text files outside `research/` and `references/drafts/` for `sound_asset_list`, `193 cues`, `ElevenLabs`), list it in `REPORT.md` with its file and line. Do not edit it.

## What LR518 says

Point (cell 2): the sound of the game (Dec 2, 2026): the list of every sound, the rules of how sound is made and played, the proposed ElevenLabs budget and the order of spending, the music, and the test Brandon asked for; `game-plan/SOUND.md`.

Ruling (cell 3), numbered like LR516 and LR517; each point one or two sentences, with the section of `SOUND.md` that holds it:

1. What governs. `SOUND.md` is the plan's sound list. It replaces the list of Nov 27 (`research/round2/sound_asset_list.md`). Row D56 of the systems file points to it. Its lists and scripts are in `game-plan/sound/`; every count and credit figure is written by script.
2. What is in it: the counts, from section 3 of `SOUND.md` and `game-plan/sound/COUNTS.txt`. Read them from the lay; take no number from this brief.
3. The rulings of section 5, each in a clause: the source of the effects (5.1), the takes (5.2), the families and what is shared (5.3), the limits on voices (5.4), the loudness (5.5), the music and how it changes, the stingers as music, Pause (5.6), no new setting and what follows which volume (5.7), phones (5.8), nothing in sound alone (5.9). Read each subsection and say what was ruled, in the file's own terms.
4. The budget (section 9): two lines; the figures of line 1 by tier; the reserve; the rate it rests on, and that the real charge is UNKNOWN; line 2, the music, 0 credits.
5. The gate and the order (section 10): no call before his number (house rule 17); the first batch is the test he asked for, with its calls and credits and the first number proposed; what is measured after the first two paid calls; the order; when he listens.
6. The music (section 7): supplied by him; the 13 places and the six extras put to him in the Music Plan (by Partner with Project Planner, version 2, Dec 2, 2026, 2:30 PM MT, STATED by Partner; the copy is `game-plan/sound/MUSIC-PLAN.md`); the route of his files (to Project Planner before the build chat exists, to the build chat after; the kit's rule is in `kit/06-ASSETS.md`, Music and sounds); what plays where he supplies no file.
7. What is cut and what is open (section 11): what has no sound on purpose (11.1), the gaps found in the plan (11.2), still his (11.3). Give the counts the sections give.
8. His words of the afternoon of Dec 2 are appended to `PLAN.md` as its last section, written after the record was closed; lines 1 to 1200 of `PLAN.md` keep their numbers.

Why (cell 4): his words of Dec 2, 10:49 AM MT (quote the sentence that asks for the list and the budget, from `PLAN.md`); house rule 17; his words of 2:00 PM MT on the test and of 2:03 PM MT on the music (from `PLAN-APPEND.md`); and in one sentence each the reasons `SOUND.md` gives for its two largest choices (every effect generated from one source; the first batch as a listening gate). End with: PROPOSAL of Project Planner; the number is his.

## Rules of the text

- Labels: MEASURED (you ran or counted it), STATED (a file or a page says it, and it is named), UNKNOWN, PROPOSAL, HIS.
- Double quotation marks hold Brandon's words alone, word for word. Words of a file, a page or a document stand in code marks.
- No em dash and no en dash. No italics. Times in Mountain Time, written like 2:30 PM MT.
- No count without the count in hand: every number you write, you read from a file or measure. Say in `REPORT.md` where.
- Put no limit in Brandon's mouth. What is not his is a PROPOSAL of Project Planner, or of Partner where the files say so.
- Match the rows around: plain declarative sentences.

## Checks to run on your scratch copy

- `python3 /tmp/dk_integrate/research/round5/audit-scripts/style_check.py` (read the script for its arguments; if you cannot work them out, say so and run your own search for long dashes, italics and curly quotes).
- `python3 /tmp/dk_integrate/research/round5/audit-scripts/verify_quotes.py` with its `--plan` option pointed at a `PLAN.md` that is the worktree's `PLAN.md` with `PLAN-APPEND.md` appended (the lead joins them as: the worktree's `PLAN.md`, then the text of `PLAN-APPEND.md`; if the first does not end in an empty line, one newline between).
- Every path in code marks that you write exists in the worktree, or in the lay, or is named in this brief as coming in with this commit or the next.

## When done

Mail the lead (message to `/root`), short: the paths of your four files, the length of LR518 in characters, the results of the checks, and the points you were not sure of. If SND-26 has not landed when you finish, say which of your sentences depend on it. Read the clock yourself for any time you write (`TZ=America/Boise date '+%-I:%M %p'`).
