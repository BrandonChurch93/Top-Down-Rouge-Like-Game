# CHECK-2: the kit after rulings KIT-15 to KIT-21

Checked Dec 2, 2026, 2:49 PM MT, by kit_checker. The set: the ten files `kit/00-README.md` to `kit/10-KICKOFF.md`, `AGENTS.md`, `kit/PROGRESS.md`, `kit/CLOCK.json`, `kit/addenda/README.md` and `config/showcase.json`, as they stand in the `out/` folders of the five writers. MEASURED: the sha256 of all 16 files are equal to the ones the writers mailed (`runs/merged-9-sha256.txt`, `runs/merged-9-sha256-mailed.txt`).

Tested against: `PLAN.md` at commit 5cf695e2 for the old quotes; `lead/mail/p196/HIS-DEC2-AFTERNOON.txt` and `lead/mail/p196/PARTNER-KIT-CHECK.answer.txt` for his words of the afternoon and Partner's points A to N and answers; the rulings `lead/mail/p196/KIT-15.sent.txt` to `KIT-21.sent.txt`; the Music Plan `lead/music/MUSIC-PLAN.partner-v2.md` (sha256 as KIT-19 names it); `HOUSE-RULES.md` and `shared/` of `studio-workflow` at commit 7921650.

## Open faults

| Kind | Open | Of these the lead's to rule |
|---|---|---|
| A. Breaks a house rule or his words | 0 | 0 |
| B. Contradiction between files, or with a ruling | 0 | 0 |
| C. A guess left to the Builder | 0 | 0 |
| D. Smaller | 1 | 1 |

- D1, the lead's to rule, does not hold the lay: `AGENTS.md` line 209 and `kit/00-README.md` line 28 say that an answer of Project Planner is logged word for word with its time in `kit/PROGRESS.md`. Neither names the heading there. The words are those of KIT-20, point 2. What would mend it: half a sentence in `AGENTS.md` line 209, for example `under Open items, beside the question`.

D1 was ruled in KIT-22 and is closed; see the last section, After ruling KIT-22. The table above is the state before that ruling.

## What ran, and what it printed

| Test | Print | Result |
|---|---|---|
| The five lists on every file: slots, template, his words, limits, pointers, words | `runs/merged-9-kc.txt` | No slot left. The tokens `KIT_COMMIT` and `PLAN_COMMIT` are the lead's to fill. |
| The files against each other | `runs/merged-9-cross.txt` | 4 flags, the same as before, none a fault: the opening prompt differs from section 9 of the brief by rulings, and three lines carry the ruled figures of the sound test (`AGENTS.md` 182, `kit/10-KICKOFF.md` 38, `config/showcase.json` 1908). |
| Pointers by heading | `runs/merged-9-heads.txt` | 114 found, none missing |
| Quotes | `runs/merged-9-quotes2.txt` | 269 passages: 233 exact parts of `PLAN.md`, 16 of the afternoon, 2 of the host words, 18 names the template quotes, 0 other. Each quote of the afternoon names the file with the date and the time. FAULTS 0. |
| House rules 1 to 54 and the rules of the quality bar cited | `runs/rules-table-9.txt` | as in the first sheet; no rule of the quality bar is uncited |
| json | both files parse | the config has the same 172 keys as `keys.json` |
| KIT-15 to KIT-18, 23 tests | `runs/merged-9-kit15.txt` | 0 faults |
| KIT-19, KIT-20, KIT-21 | `runs/merged-9-kit19.txt` | 0 faults |
| Numbers that entered since the kit as laid | `runs/merged-9-newnumbers.txt` | read by hand, see below |
| Lines of the template changed since the kit as laid | `runs/merged-9-template-new.txt` | 36 lines, each a ruling named in a `NOTES.md` |

## Ruling by ruling

- KIT-15, points A to N, answers 4, 7 and 11, and P, Q, R: one test each, 0 faults. A: the split 18 and 18 of the quality hours. B: gates and the live address. C: the host is his Vercel; the shared rules at 7921650. D: a push that fails, with the one guard of 60 minutes. E: the comparison sets. F: the check of the approved pictures. G: M10. H: F9 carries the live address. I: the render host. J: the status he can ask for. K: leftovers of the template. L: `kit.commitNote`. M: 02 line 99. N: the title of the build chat. Answer 4: no gate passes because tries ran out. Answer 7: the addendum line goes to Project Planner. Answer 11: ElevenLabs is 0 and the test comes first. P: the opening prompt. Q: the music is his to supply. R: his words of 2:07 PM MT.
- KIT-16: no line sends the Builder to Brandon with a question that S1 to S4 cover. The two addresses stand in `AGENTS.md` lines 209 and 210 and in `contacts` of the config, the same in each.
- KIT-17: no line says or implies that a picture drawn in the build needs no approval of his (`AGENTS.md` 123, 141, 190, 213; 03 lines 82, 131, 145; 06 lines 308, 312, 314, 317).
- KIT-18: the quarter of rule 50 is of `quality.gameHours`; 4.5 stands only beside the key (08 lines 125 and 129). S6 holds the run on his phones.
- KIT-19: the route of his music files (C1) and the Music Plan put to him on Dec 2, 2026, 2:30 PM MT (C2) are said the same in every file that says them. The rule of taking a file in has one home, `kit/06-ASSETS.md`, Music and sounds; every other file points to it by its heading. `Music file` stays `None` in the prompt block.
- KIT-20, point 1: item 6 of `AGENTS.md` (line 213) and the list of `kit/10-KICKOFF.md` (line 65) hold the same 10 things in the same order, 10 of 10 and 10 of 10. The closing sentence of item 6 stands with the clause on the quality check. `AGENTS.md` line 99 is unchanged.
- KIT-20, point 2: `kit/00-README.md` lines 26, 28 and 37 hold the order as ruled; line 48 still says that the Builder never edits the plan; no other file states an order of its own.
- KIT-21: `kit/06-ASSETS.md` line 345 (point 10) and line 336 (point 1) hold the ruling; the points 1 to 9 keep their numbers; no file cites a point by its number.

## Faults found in this check and mended

Each was mailed to its writer, mended, and read again in the file.

| Fault | Kind | Where | Mended in |
|---|---|---|---|
| The sentence on the play reviews still said the old thing (KIT-15, R2) | B | `kit/01-BRIEF.md` 53 | run 7 of the subject sheet |
| A pointer named the wrong part of `AGENTS.md` | D | `config/showcase.json` 1869 | run 9 of the rules sheet |
| Three quotes of the afternoon did not name the file | D | `kit/10-KICKOFF.md` 9, 38, 174 | run 9 of the rules sheet |
| A pointer named the wrong part of `AGENTS.md` | D | `kit/08-BUILD-ORDER.md` 71 | run 7 of the order sheet |
| The two lists of what stays with Brandon were short by two | B, the lead's | `AGENTS.md` 99, 213; `kit/10-KICKOFF.md` 65 | KIT-20, point 1 |
| A place with no file was said to be silent, flatly, against point 9 of the rule | B | `AGENTS.md` 183; `kit/10-KICKOFF.md` 174; `kit/PROGRESS.md` 128; `config/showcase.json` 1922; `kit/01-BRIEF.md` 76; `kit/03-METHOD.md` 168 | runs 9, 7 and 7 |

## Numbers and limits

The numbers that entered since the kit as laid, read line by line in `runs/merged-9-newnumbers.txt`: 18 and 18 (house rule 3); the guard of 60 minutes (point D); 4.5 beside the key `quality.gameHours`; the 28 calls, 2,560 and 3,000 credits of the ruled sentence on the sound test; Partner's `over 15 minutes twice` (his answer, point D); of KIT-19 the 13 places, the six extras and the 2 minutes of a land track, which is told to him and is no gate; of KIT-20 rule 3, rules 18 to 27 and the score 7 of house rule 3; of KIT-21 levels 6 to 10, 1 to 5 and the ten levels of a land (`PLAN.md` line 77). The others are times, dates, rule, step, item and section numbers. I found no limit that he did not state.

## For the lead at the lay

Not faults. Each is true of the tree at f4b345cf, MEASURED with `git cat-file -e`.

1. `game-plan/SOUND.md` and `game-plan/sound/` with `MUSIC-PLAN.md` are not in the tree; the kit points to them. `kit/06-ASSETS.md` line 345 says that `SOUND.md`, section 7, says the same of a second track: true of the lay of sound_plan_writer at this run (its lines 1661 and 1670).
2. `research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt` and `PARTNER-KIT-CHECK.answer.txt` are not in the tree; 19 lines of the kit name the folder.
3. The last section of `PLAN.md` with his words of the afternoon (`AGENTS.md` lines 191 and 206).
4. `kit/shared/` laid again at 7921650 (`AGENTS.md` line 5, `kit/PROGRESS.md` line 12).
5. The tokens: `KIT_COMMIT` in `kit/PROGRESS.md` line 13 and `config/showcase.json` line 2159; `PLAN_COMMIT` in `config/showcase.json` line 29.
6. If he gives music files before the build chat exists, these lines say that none is supplied and change with `sound.musicFiles`: `AGENTS.md` 20 and 183; `config/showcase.json` 1922; `kit/01-BRIEF.md` 76; `kit/03-METHOD.md` 168; `kit/10-KICKOFF.md` 28 and 43; `kit/PROGRESS.md` 71 and 128.
7. `AGENTS.md` line 209 gained one sentence that KIT-20 does not name (log an answer by mail; where it stands is Which file wins, 4). It agrees with line 28 of the order and `NOTES.md` of the rules writer names it.

## The sheets

`CHECK-kit_rules_writer.md` (run 9), `CHECK-kit_subject_writer.md` (run 7), `CHECK-kit_look_writer.md` (run 4), `CHECK-kit_method_writer.md` (run 7), `CHECK-kit_order_writer.md` (run 7), `CHECK-approved_set_compiler.md` (run 3, not run again: the approved set did not change). The first sheet of the whole kit is `CHECK.md`.

## After ruling KIT-22

Read Dec 2, 2026, 3:00 PM MT, on the files as mended on ruling KIT-22 (copy in `kit_checker/snap/rules-13/`). MEASURED: the sha256 of all 16 files are equal to the ones mailed (`runs/merged-10-sha256.txt`, `runs/merged-10-sha256-mailed.txt`); `AGENTS.md` is d91f07fe7eb74c53855527f9c82be02c8794be416dd746e86e762c1916cff0b0 and `kit/00-README.md` is 75f08eeb16dda9bb16c73575720c1a17d1756079d953a0b9c76d18c6a70cb900; the other 14 files are as in run 9.

D1 is closed. `AGENTS.md` line 209 (item 2) now says that the pick and the question are logged under `Open items` of `kit/PROGRESS.md`, and the answer by mail there too, beside its question, word for word, with its time and who answered; the item stays in the list, marked answered. Line 210 (item 3) gains `An answer of Partner is logged the same way.` `kit/00-README.md` line 28 names the heading (`under Open items`), and line 26 says that an answer of Partner stands there once it is logged under `Open items`. The heading `## Open items` stands at line 115 of `kit/PROGRESS.md`, which did not change (only the word none stands under the heading; KIT-22, point 4). Four lines changed and no other (`diff` of `snap/rules-12` and `snap/rules-13`); no line added or removed; no number entered. `NOTES.md` line 64 names KIT-22.

Run again on the sixteen files (`runs/merged-10-*`): `kit19.py` 0 faults, `kit15.py` 23 tests and 0 faults, `quotes2.py` FAULTS 0, `heads.py` 114 found, `cross.py` the same 4 flags, both json files parse.

Open faults after KIT-22: A 0, B 0, C 0, D 0.

## After ruling KIT-23

Read Dec 2, 2026, 3:03 PM MT, on the files as mended on ruling KIT-23 (copy in `kit_checker/snap/rules-14/`). MEASURED: the sha256 of all 16 files are equal to the ones mailed (`runs/merged-11-sha256.txt`, `runs/merged-11-sha256-mailed.txt`); `kit/PROGRESS.md` is a432f146c715f68573db894a9f91eda32e62af330a64648c0c58555810713079 and `config/showcase.json` is 437056489465c8424f4a7f5bc509d7314b911aa7f925b3ef1656c008d9177f73; the other 14 files are as after KIT-22. Both json files parse; the config has its 172 keys.

The fact of KIT-23 is said rightly, in three lines and no other changed (`diff` of `snap/rules-13` and `snap/rules-14`; `runs/merged-11-kit19.txt`, the last part, 8 facts, 0 faults).
- `config/showcase.json` line 32, `plan.quotesCheckedAtNote`: `Lines 1 to 1200 of PLAN.md are the same at both commits. The commit that plan.commit names adds one last section to PLAN.md: his words of the afternoon of Dec 2, 2026. Project Planner measures that at the lay.` MEASURED: `PLAN.md` at 5cf695e2 has 1200 lines. `AGENTS.md` line 191 says the same.
- `config/showcase.json` line 2160, `kit.commitNote`: the sentence of KIT-15, point L, stands first (the first commit of the kit), and one sentence follows: `The fixes after Partner's check of Dec 2, 2026, are in the commit that follows the one plan.commit names.`
- `kit/PROGRESS.md` line 13, the line Kit: the same words after `laid at commit KIT_COMMIT`.
- The tokens: `KIT_COMMIT` once in `kit/PROGRESS.md` (line 13) and once in the config (line 2159); `PLAN_COMMIT` once, in the config alone (line 29).
- No line of the sixteen files says that `PLAN.md` is the same file at both commits or did not change after 5cf695e2, and none says that the kit is whole in its first commit (0 lines each). The lines of 01, 04 and 06 that say a quote is copied from `PLAN.md` at commit 5cf695e2 stay true, since lines 1 to 1200 stand.
- No line added or removed; no number entered but the 1200 of the ruling. `NOTES.md` line 64 names KIT-23.

Run again on the sixteen files (`runs/merged-11-*`): `kit19.py` 0 faults, `kit15.py` 23 tests and 0 faults, `quotes2.py` FAULTS 0, `heads.py` 114 found, `cross.py` the same 4 flags. The test of point L in `kit15.py` was changed with the ruling: it asked for the one sentence of KIT-15 alone and now asks that it stand first.

Open faults after KIT-23: A 0, B 0, C 0, D 0.
