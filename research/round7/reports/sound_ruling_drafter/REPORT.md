# REPORT of sound_ruling_drafter: the last edits of the sound commit

Written 3:13 PM MT, Wed Dec 2, 2026 (clock read), after the mends of mails SRD-2, SRD-4 and SRD-5 of Project Planner (section 8). For Project Planner. Nothing was written into `/tmp/dk_integrate`; no commit, no push. The worktree stood at f4b345cf, clean, when the edits were tested.

Labels: MEASURED (I ran or counted it), STATED (a file says it, named), UNKNOWN, PROPOSAL. Quotation marks are kept for Brandon's words; this file holds none.

## 1. The files

- `edits.json`: 31 edits to 5 files (MEASURED by `apply_edits.py`). Each has `file`, `old`, `new`, `why`.
- `apply_edits.py`: `python3 apply_edits.py <root> [--check] [--edits <file>]`. It checks the edits in order, each against the file as it stands after the edits before it. It writes only after all 31 have fitted, so a list that fails leaves the folder untouched. Exit 1 at the first edit that does not fit.
- `LR518.md`: the row alone, one line.
- `build_edits.py`: makes `edits.json` and `LR518.md`. It copies each of his strings out of `PLAN.md` or `PLAN-APPEND.md` by program, so none was typed. It asserts that each `old` stands once in the worktree's file.
- `scratch/`: the five files with the edits applied. `base/`: the five files as they stand at f4b345cf (both made fresh with `git show f4b345cf:<file>`). `PLAN.joined.md`: the worktree's `PLAN.md` with `PLAN-APPEND.md` after it.

## 2. The checks, on the scratch copy (all MEASURED)

- `apply_edits.py scratch --check`, then without `--check`: 31 of 31 fit, 0 misfits, 5 files written. A list with one broken edit stops with exit 1 and writes nothing. A second run on the edited copy stops at edit 1 with exit 1 (the edits are not applied twice).
- `style_check.py` on the five files: exit 0 before and after; no line listed.
- `verify_quotes.py --plan PLAN.joined.md` on the five files: exit 0. Quoted strings before and after: `game-plan/LEAD-RULINGS.md` 50 and 54, `game-plan/GAME-PLAN-systems.md` 23 and 23, `game-plan/README.md` 8 and 10, `README.md` 0 and 4, `WHAT-IS-HERE.md` 0 and 0; 0 not found. `LR518.md` alone: 3 quoted strings, 0 not found.
- My own search of every `new` text: 0 long dashes, 0 curly quotes, 0 asterisks, 0 exclamation marks, 0 characters outside ASCII.
- Paths: every string in code marks that the edits add and that holds a slash exists in the worktree at f4b345cf or in the writer's lay. Bare names (`CHECK.md`, `NOTES.md`, `events.tsv`, `slots.tsv`, `PRACTICE.md`, `MUSIC-RESEARCH.md`, `MUSIC-ADDITIONS.md`, `sources.tsv`) exist in the helpers' folders on the planning machine. `sound.musicFiles` is a key of `config/showcase.json` (present, an empty list). `record/` and the eight folder names not yet in the repo are named in the brief as coming in.
- LR518: 11,274 characters (11,274 bytes), under 12,000. One line, four cells, 5 bars. `game-plan/LEAD-RULINGS.md` goes from 675 lines to 677 (the bullet and the row) and ends in one newline.
- The lay I read last: `game-plan/SOUND.md` sha256 be8eca5c4251c84942adbce6ba7cc36eff1cd2028045f43661521267aa5fd038, 2,569 lines, read at 3:01 PM MT (the build after mail SND-28; the build before it was 40c6e211, 2,570 lines). Every numeral of LR518 but 1200 (the line count of `PLAN.md`, `wc -l`) stands as a string in `SOUND.md`, `COUNTS.txt` or `BUDGET.txt` of the lay at that sha (67 numerals, by script). If the writer builds again, to run `build_edits.py` again is not enough: the numbers are typed in it from the lay and must be read again.
- The build that is laid is not the one I read for the edits. The edits and LR518 were read from build be8eca5c (the line above). The build laid is `game-plan/SOUND.md` sha256 39f82fd576de679e072e711f2bce14ae8cb1e0dc930fb989045cf3d5d63f2732, 2,564 lines, 633,066 bytes: the same words in another form (mail SRD-5 of Project Planner: the repo's style check stopped the commit on seven nested list lines, and the writer mended the form and no word). MEASURED by me at 3:13 PM MT, the build be8eca5c against the build laid: lines 42 to 44 and lines 2554 to 2559 of the older build differ and no other line; the words and numbers of the two files are the same and in the same order (107,615 in each, by script, with the punctuation and the list marks left out); two colons became full stops and five list marks are gone; the 50 headings are the same, so no section I cite moves. Against the build laid: every numeral of LR518 but 1200 stands in it or in `COUNTS.txt` or `BUDGET.txt`; the two bullets of section 7 that LR518 (3) and (6) rest on stand word for word; 11.2 has 16 numbered points and 11.3 has five; the figure 3,000 credits stands six times; `style_check.py` exits 0 on it.

## 3. What I changed and why

E1, `game-plan/LEAD-RULINGS.md` (edits 1 to 8): the title to Dec 2; the heading; the paragraph under it; the sentence on the last ruling; the words LR518 rests on; What Brandon has seen; the bullet; the row.

E2, `game-plan/GAME-PLAN-systems.md` (edit 9): the fifth cell of row D56 now begins with game-plan/SOUND.md (LR518) and says that it replaces the list of Nov 27. No code marks, as the cell had none.

E3, `game-plan/README.md` (edits 10 to 17): line 11 (one sentence on LR518 and one on the afternoon), line 70 (one row still), line 86 (three small edits), line 131, line 132, line 143. Nothing new on the review stops: the clauses that speak of them stand as they stood.

E4, `README.md` (edits 18 to 25): a to f of the brief.

E5, `research/round7/reports/WHAT-IS-HERE.md` (edit 26): one new section at the end. No file counts.

SRD-2, part D (edits 27 to 31): five lines of section 7 below that Project Planner asked to have edited. `game-plan/GAME-PLAN-systems.md`, the two lines on the ElevenLabs number (27 and 28); `game-plan/LEAD-RULINGS.md`, His alone to give (29); `game-plan/README.md`, the list that began `Before a build kit is written:` (30); `README.md`, one sentence after the list of Read in this order (31).

## 4. What I was not sure of, each with its two readings

1. The minute of the answer on the budget. Settled by SRD-2, part A: no file proves which message of Project Planner held the budget in short, so edit 6 names no minute. It says that Project Planner gave him the proposed budget in short in the chat that afternoon, with the test, and labels that STATED by Project Planner, with the note that the message is not in the repo. His asking stands in his own words: the quote of 2:00 PM MT now runs on through his question on the proposed budget, copied by program from `PLAN-APPEND.md`. The name of the document, `Dusk Knight - Sound list and proposed budget`, is STATED by the brief of Project Planner; I found it in no other file.
2. The heading of line 602. `PLAN.md` line 1089 cites the old heading whole, in code marks, and lines 1 to 1200 keep. Reading A (taken): the old heading stays whole and `, and the sound` is added at its end, so the cite still finds its heading. Reading B: `the window rule, the pack pages and the sound`, which reads better and leaves line 1089 citing a heading that no longer stands. Line 1089 also says `40 rulings`, which is right for LR478 to LR517 and silent on LR518.
3. The sentence on the last ruling (line 606). Reading A (taken): P2C-194 stays, as the last ruling written into the rows LR478 to LR517, and a new sentence names LR518 as the last row of the section. Reading B: the sentence is rewritten so that LR518 is the last ruling written; then the tie of P2C-194 to his message of 2:36 AM needs a new place.
4. E4e, which file names the commit of `kit/shared/`. The brief names `kit/00-README.md`. MEASURED at f4b345cf: `kit/00-README.md` holds no commit; `kit/PROGRESS.md` line 12 does (f3d58b2), with `AGENTS.md` line 5 and the key `kit.sharedRulesCommit`. I wrote `kit/PROGRESS.md`. If the next commit puts the commit into `kit/00-README.md`, change the name in edit 24.
5. E4f, the rules read again. I wrote: read again on Dec 2, 2026, at commit 7921650, which differs from f3d58b2 in `PERPLEXITY-FACTS.md` alone, MEASURED by Project Planner. That is STATED by your ruling KIT-15, point C10. No time: I found none in `KIT-15.sent.txt` or in Partner's answer. The page then says both that the kit's copy is of a commit named in `kit/PROGRESS.md` (f3d58b2 until the next commit) and that the rules were read at 7921650: both true today.
6. E4c, the count of rulings that rest on his words. The page said five; `game-plan/README.md` line 86 names the five (LR339, LR459, LR467, LR513, LR516). I wrote six, with LR518. Reading B: LR518 is not counted, since most of it is a PROPOSAL; then edits 14 and 20 lose the number.
7. E4d, the row of `references/approved/`. The old row said that a pick that narrows a round is not an approved picture. The folder's own `README.md` now gives the rule (a picture his words name by its id as his pick or favourite, or a group his words praise). Reading A (taken): the old sentence is dropped and the row points to that `README.md`. Reading B: keep the old sentence. 172 pictures: MEASURED, `git ls-tree -r --name-only HEAD -- references/approved` gives 184 files, 172 of them PNG; the folder's `README.md` says 172 too.
8. E3, line 132. It does not speak of the ElevenLabs number. I added one sentence on LR518 (edit 16). Reading B: leave the line; drop edit 16.
9. E4a. I replaced the third sentence of the Stage paragraph alone. Its first two sentences (five rounds done, Round 6 run, a second pass follows) stand as they stood: I could not measure whether the second pass still follows. Out of date in the same way and not edited: the bullet that says a seventh round is under way, and the row of `research/round7/` that says the work goes on.
10. E5. MEASURED: 10 of the 19 folders have files in the repo at f4b345cf already (from commit 6f9caf6e), so they do not come in new; the section says so. The other nine are new. I wrote that for the two checkers the content of `record/` is what is laid; that is STATED by `sound_coverage_checker/record/README.md` for its own folder and taken from the brief for the numbers checker. My own folder, `sound_ruling_drafter`, is laid too (SRD-2, part C) and has its bullet; the section counts 19 folders, 10 here before, nine new, two with `record/` and 17 without, each MEASURED again by me.
11. The row's second cell. I added `(changes row D56 of game-plan/GAME-PLAN-systems.md; read with LR513, S16)` in the manner of LR515 and LR516. The brief did not ask for it; cut it if unwanted.
12. LR518 (5), when he listens. I wrote the three listening stops of 10.4 and did not write that they are tied to the three review stops, so that the row says nothing on the review stops. Reading B: add the tie, as 10.4 has it.

## 5. What depends on SND-26

SND-26 is in the lay I read (`MUSIC-PLAN.md` is there; sections 1, 5.8 and 7 hold its points). These sentences rest on it: LR518 (3), Phones, the clauses on a supplied track's MP3 copy and on how a long track is held; LR518 (3), Music, the clause on what the list asks of every track; LR518 (6) whole; the row of `SOUND.md` in `game-plan/README.md` (edit 11), for `sound/MUSIC-PLAN.md`; the new bullet of `README.md` (edit 21), for the copy of the Music Plan.

## 6. Every count I wrote, and where it comes from

LR518, from the lay at the sha above:

- (1) 193 cue IDs: `SOUND.md` section 3 (STATED there from the list of Nov 27).
- (2) 1,332 and 1,966; 18 and 6; 726 and 1,000, 535 and 851, 71 and 115; 66 and 1,266; 344: `sound/COUNTS.txt` part 1. 12 groups: the 12 group lines of that table, counted by me. 4,248, 124, 29, 0: `COUNTS.txt` part 2; 4,095: `SOUND.md` section 3 (and 4,248 less 124 less 29).
- (3) 5, 3, 1 takes, takes 4 and 5, seven walls, six grounds, 4 s: 5.2. 545, 72, 439, 106, 8 lords: 5.3. 16, 3, 2, 1, 7 groups: 5.4. -16 to -18 LUFS, -1 dB: 5.5. 6 dB (twice), 6 stingers: 5.6. Eight war horns: 5.7. Seven rules and five tests: the numbered lists of 5.8, counted by script.
- (4) 117,000 and 1,966; 106,640 and 1,851; 57,120 and 968; 29,250, 26,660, 14,280; 146,500, 133,500, 71,500; 500: 9.5 and 10.2. 40 and 10 credits a second: 9.1. 0 credits and 2:03 PM MT: 9.4 and section 7.
- (5) 28 calls, 2,560 credits, 3,000 credits, the first two calls, the third call, three stops: 9.5, 10.1, 10.4.
- (6) 13 places, 11 `must` tracks, six extras, version 2, 2:30 PM MT, 18 rows, levels 6 to 10 and levels 1 to 5 of a land: section 7. The table of section 7 has 19 rows of places (13 and 6), counted by script.
- (7) two regular enemies, 29, 5 and 24: 11.1. 16 points: the numbered list of 11.2, counted by script. Five points: the numbered list of 11.3, counted by script.
- (8) 1200: `wc -l` of the worktree's `PLAN.md`.

Elsewhere: 3,000 credits (edit 15): `SOUND.md` of build be8eca5c, where the figure stands six times: in sections 2, 3 (twice), 9.5, 10.1 and 11.3 (MEASURED: a search of the file for the figure, each hit under its section head). The last section of `PLAN.md` (`PLAN-APPEND.md`) holds no figure: it says that the first number proposed for the test stands in `game-plan/SOUND.md`. 172 pictures (edits 18 and 22): point 7 above. Commits 291981f5 and f4b345cf: `git log` of the worktree for `kit`, `AGENTS.md`, `config` and `references/approved`. 7921650 and f3d58b2: point 5 above. 19 folders, 10 and nine, 2 and 17, nine readers, four checkers (edit 26): `ls` of `/home/user/workspace/dk_decisions/round7/` (18 names that hold `sound`, my own among them, and `music_brief_researcher`), `git ls-tree` at f4b345cf for each, and a test for `record/` in each. Six rulings: point 6 above. The times 10:49 AM, 2:00, 2:03, 2:07 and 2:30 PM MT: `PLAN.md`, `PLAN-APPEND.md` and `SOUND.md` section 1. Section 11.3 (edit 29): the heading of that number in `SOUND.md`.

## 7. E6: other lines the sound plan makes wrong or leaves behind

Not edited when this list was made. Five of them are edited since, on the word of Project Planner (SRD-2, part D; edits 27 to 31): lines 609 and 683 of `game-plan/GAME-PLAN-systems.md`, line 610 of `game-plan/LEAD-RULINGS.md`, line 141 of `game-plan/README.md`, and Read in this order of `README.md`. The line numbers are those of commit f4b345cf.

Searched: the worktree's text files outside `research/` and `references/drafts/` for `sound_asset_list`, `193 cues`, `ElevenLabs`, and for `LR517`. `193 cues`: 0 lines.

- `game-plan/GAME-PLAN-systems.md` line 609: says the number is his to state after he has read `SOUND.md`. It does not hold the test first or the supplied music.
- `game-plan/GAME-PLAN-systems.md` line 683: the ElevenLabs number; the same.
- `game-plan/GAME-PLAN-systems.md` lines 619 and 639: `LR478 to LR517`; LR518 is not named.
- `game-plan/GAME-PLAN-systems.md` line 606: right as it stands (it says `SOUND.md` takes the place of the list of Nov 27, D56).
- `game-plan/SPINE.md` line 21: names `sound_asset_list.md` among the research of round 2. Right as a record; it does not say that the list is replaced.
- `game-plan/LEAD-RULINGS.md` line 610, His alone to give: does not name `SOUND.md` section 11.3. It is inside lines 602 to 626 but not among the points of the brief, so I left it. A sentence that would fit at its end: `and what game-plan/SOUND.md section 11.3 lists (LR518)`.
- `game-plan/README.md` line 141: `Before a build kit is written:` with `the ElevenLabs number or none`. The kit is written.
- `PLAN.md` lines 1089 (`40 rulings`, the heading cited), 1191 (the number, after he has read it) and 1196: kept by the rule that lines 1 to 1200 keep; the appended section answers them.
- `README.md`, Read in this order: does not name the kit.
- The kit (the next commit's, by KIT-15): `AGENTS.md` line 182; `kit/01-BRIEF.md` line 78; `kit/03-METHOD.md` lines 165, 166 and 171; `kit/06-ASSETS.md` line 336; `kit/07-QUALITY-BAR.md` line 85; `kit/08-BUILD-ORDER.md` lines 114 and 170; `kit/10-KICKOFF.md` lines 29, 32, 38, 121 and 167; `kit/PROGRESS.md` lines 69 and 127. Each says that no number is stated; none holds the test first, and I did not read each for the supplied music. `kit/03-METHOD.md` line 165 holds two long dashes (seen in the search's print).
- The brief's line numbers for `README.md`: the bullet of Dec 2, 10:48 and 10:49 AM, is line 17 at f4b345cf, not line 12 (line 12 is the bullet of Nov 29). The edits anchor on text, so nothing follows from it.

## 8. The mends of SRD-2 (mail of Project Planner, Dec 2, 2026), and what was not written as given

- A, edit 6: as point 1 of section 4 says. Edit 21 is unchanged.
- B1, LR518 (3), Music: the clause that no music track holds a horn is gone. In its place: of every track the list asks no horn, no spoken word and no singing, and what he supplies is used as it is (section 7, the bullet that begins `What this list asks of every track`). The horn and the drum of the warning stay sound effects.
- B2, LR518 (6): one sentence on the second track of a land, from the bullet of section 7 that begins `PROPOSAL of Project Planner (Dec 2, 2026), following the Music Plan`. The words that no row is added rest on the table of section 7 (`no row`, in the row of extra 2) and on the sentence that the list keeps its 18 rows.
- B3: LR518 has 11,274 characters.
- C, edit 26: the bullet of `sound_ruling_drafter`, and the counts 19, nine and 17.
- D, edits 27 to 31.
- E: the two bullets of section 7 are cited by their first words; I read them again in the build be8eca5c and they stand there word for word.

Not written as given:

- D3: the sentence of His alone to give already had an `and` before its last member. I moved it, so the list reads: what the head above lists, what `game-plan/STORES.md` section 15 asks of him, the three points of LR516 that are his at the first pack, and what `game-plan/SOUND.md` section 11.3 lists (LR518).
- D1: the two additions are one edit (27). The sentence on the music is: The music is supplied by him and none is generated (his words of 2:03 PM MT that day).
- A: the quote of 2:00 PM MT is one string that holds both the sentence on the length of the document and his question, since the two follow each other in his message.
- B2: the label (PROPOSAL of Project Planner, following the Music Plan) stands after the words on the second track, as section 7 labels that bullet.

After the checks (mail SRD-4 of Project Planner): `edits.json`, `LR518.md` and `apply_edits.py` are frozen as mailed at 3:01 PM MT, and this file alone was changed after that. Project Planner changed one line of `PLAN-APPEND.md` after my checks, a sentence of his own that holds no words of Brandon (STATED by Project Planner: line 42, on which sections of `game-plan/SOUND.md` hold his words and which follow them; the file has 46 lines and sha256 f7edbe885f4cf49649e46db3f0fb39d0721eacf6e86d39217102b42837ca7e94, which I MEASURED too at 3:06 PM MT). No text of `edits.json`, `LR518.md` or this file repeats the old sentence (MEASURED by search). I made `PLAN.joined.md` again from the new file and ran `verify_quotes.py` on the five edited files once more: exit 0, 0 not found.
