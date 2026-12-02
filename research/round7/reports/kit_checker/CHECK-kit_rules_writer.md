# CHECK of kit_rules_writer, run 14 (CHECK-5, after KIT-28 and KIT-30)

Read Dec 2, 2026, 4:22 PM MT, on the files as mended on rulings KIT-28 and KIT-30 (copy in `kit_checker/snap/rules-18/`), against the files of CHECK-4. MEASURED: the changed files are equal to the sha256 of KIT-31 and of the writer's mail (`runs/merged-15-sha256.txt`, `runs/merged-15-sha256-mailed.txt`):

- `AGENTS.md` a47edeb263e6e091beac067eb685d8d201311ae692a7ce26e3fd2d1d3f430606
- `kit/PROGRESS.md` 883e74efd2550d75d6b7d2c134daa613c891f10b59d578a389f37722cef82b5f
- `config/showcase.json` a7bc28f8be1f5e16808d66503d0030575880a4e2ece4a2c505f9dcd5cec44e1e

The state after KIT-28 alone was read too (prints `runs/merged-14-*`) and was not reported: KIT-29b stopped it, and KIT-30 worded the same places again.

| kind | count | the lead's to rule |
|---|---|---|
| A. breaks a house rule or his words | 0 | 0 |
| B. contradiction between files | 0 | 0 |
| C. a guess left to the Builder | 0 | 0 |
| D. smaller | 0 | 0 |

- R1: `AGENTS.md` 5, the sentence of KIT-30 exactly, after the words does not hold the start.; one insertion against the file of CHECK-4, no other line differs.
- R2: `kit/PROGRESS.md` 12, exactly the line of KIT-30; no other line differs.
- R3: config `kit.sharedRulesNote`, exactly the value of KIT-30, right after `sharedRulesCommit`; 1503 leaves, one key added, none removed, none changed; one line added (2171), no other differs.
- Both json files parse; the tokens stand; the config has its 172 keys. The other four files of this writer are byte for byte the files of CHECK-4. `NOTES.md` names KIT-28 and KIT-30.
- The first words of the two cut pieces stand in no file of this writer.

Run on the sixteen files (`runs/merged-15-*`): `kit30.py` 0 faults (38 facts), `kit24.py` 0, `kit25.py` 0, `kit15.py` 23 tests and 0 faults, `kit19.py` 0, `quotes2.py` FAULTS 0, `heads.py` 124 found, `cross.py` the same 4 flags. Rule 1 of KIT-28 kept: neither piece was opened or printed. The whole result is in `CHECK-5.md`.

## Open after run 14

Nothing. A 0, B 0, C 0, D 0.

What follows is the sheet of the run before, kept as the record.

---

# CHECK of kit_rules_writer, run 13 (CHECK-4, after KIT-26)

Read Dec 2, 2026, 4:04 PM MT, on the files as mended on ruling KIT-26 (copy in `kit_checker/snap/rules-16/`). MEASURED: `AGENTS.md` is 53ad8d3f1beea241aea11c383abe9503e71c5f697b0420899484405bcb3bd905 and `config/showcase.json` is 5fb5c921c446be59e1f512be7b4aa01b7ca04531dc06c3391909013295d033bf, equal to the values of KIT-27 and of the writer's mail (`runs/merged-13-sha256.txt`, `runs/merged-13-sha256-mailed.txt`); the other 14 files are as in run 12.

| kind | count | the lead's to rule |
|---|---|---|
| A. breaks a house rule or his words | 0 | 0 |
| B. contradiction between files | 0 | 0 |
| C. a guess left to the Builder | 0 | 0 |
| D. smaller | 0 | 0 |

- Mend A: `AGENTS.md` 219, the first sentence exactly as ruled, the rest of the bullet as before.
- Mend B: `AGENTS.md` 125, the two old sentences replaced by the three of the ruling, exactly, the rest as before; config `hosting.note` (line 2073), its last sentence exactly as ruled, the rest as before, and no other leaf of the config changed.
- Mend D: `AGENTS.md` 220, one insertion alone, the cite of `research/round7/lead/mail/p196/PARTNER-KM-1.answer.txt` in code marks and in brackets after 3:40 PM MT; named once in the 16 files; the file exists on the planning machine.
- Nothing else differs from the files of run 12: `AGENTS.md` lines 125, 219, 220 and config line 2073, no line added or removed. Both json files parse; the tokens stand; the config has its 172 keys. `NOTES.md` names KIT-26.

Run on the sixteen files (`runs/merged-13-*`): `kit26.py` 0 faults (29 facts), `kit24.py` 0, `kit25.py` 0, `kit15.py` 23 tests and 0 faults, `kit19.py` 0, `quotes2.py` FAULTS 0, `heads.py` 121 found, `cross.py` the same 4 flags. The test C2 of `kit15.py` was changed with the ruling: the sentence may carry the mark of mend A. The whole result is in `CHECK-4.md`.

## Open after run 13

Nothing. A 0, B 0, C 0, D 0.

What follows is the sheet of the run before, kept as the record.

---

# CHECK of kit_rules_writer, run 12 (CHECK-3, after KIT-24)

Read Dec 2, 2026, 4:00 PM MT, on the files as mended on ruling KIT-24 (copy in `kit_checker/snap/rules-15/`), as they stood when KIT-25 came at 3:48 PM MT. MEASURED: the sha256 of all 16 files are equal to the 16 of KIT-25 (`runs/merged-12-sha256.txt`, `runs/merged-12-sha256-mailed.txt`). Of this writer:

- `AGENTS.md` aed81a11978330210e8df936590be8cc44415d0c241a74b4154a07a46d96b8e4
- `kit/00-README.md` 75f08eeb16dda9bb16c73575720c1a17d1756079d953a0b9c76d18c6a70cb900
- `kit/10-KICKOFF.md` 364103375eeaec804525b06fad25e45b3d90c9db301eb0745aad5b6553db0090
- `kit/PROGRESS.md` 39bc6829e148890253814ee1dc4288a252f36c54743fd0dcf3ce3ce8affb71fb
- `kit/CLOCK.json` 77a4623d8843adf1063bd7eaf3732102cd65f8d6430e8acb326aa35cb5b15c87
- `kit/addenda/README.md` f5749da9189915c11f881a42069ba7320ad3da8aaf1ad29cd18a1e62a75c4830
- `config/showcase.json` dd4edc02808a03f2ed7756a168f0fc7ccc95189bc3148833889606b6983ec74f

Lines added or changed since the repo at 1bae1818 (`runs/merged-12-kit25.txt`, part a; each read whole in `runs/merged-12-changed.txt`): `AGENTS.md` 107, 108, 119, 125, 219, 220 (new), 222, 228, 229, 235; `kit/10-KICKOFF.md` 32, 42, 57, 178; `kit/PROGRESS.md` 13, 15, 17 (new), 133, 137; `config/showcase.json` 1870, 2033, 2055, 2061, 2063 to 2071 (new), 2073, 2169.

| kind | count | the lead's to rule |
|---|---|---|
| A. breaks a house rule or his words | 0 | 0 |
| B. contradiction between files | 0 | 0 |
| C. a guess left to the Builder | 0 | 0 |
| D. smaller | 0 | 0 |

- M1 stands in `AGENTS.md` 108 and config 2033 (`working.pushRetryNote`); M2 in `AGENTS.md` 235; M3 in `kit/10-KICKOFF.md` 32; M4 in `kit/10-KICKOFF.md` 178 and `kit/PROGRESS.md` 133; M5 in `AGENTS.md` 222 and 228 and config 2061; M6 in `AGENTS.md` 107, 119, 125, 219, 220, 229, `kit/10-KICKOFF.md` 42 and 57, `kit/PROGRESS.md` 17 and 137, and the seven keys of `hosting.workingCopy`, which hold no address; ALSO in `kit.commitNote` and `kit/PROGRESS.md` 13.
- Lines 21 to 31 of `kit/10-KICKOFF.md` are byte for byte as at 1bae1818; line 32 differs in the three sentences of M3 alone.
- His words of 2:03 PM MT are whole and exact in `AGENTS.md` 183 and 235, config 1912 and `kit/10-KICKOFF.md` 174.
- Both json files parse; `KIT_COMMIT` config 2168 and `kit/PROGRESS.md` 13; `PLAN_COMMIT` config 29; the config has its 172 keys.
- Two remarks went to the lead and are his to rule; they are no fault and nothing is to be mended on them without his ruling (KIT-6): (a) `AGENTS.md` 219, the mark (his words, above) now closes the sentence that also holds Partner's words in anything a visitor is given; (b) `AGENTS.md` 125 and 220, the working review page on the private working copy from Phase 0 and the working copy of the game from the first play review. A third, (c), is a note alone: `kit/10-KICKOFF.md` 57 carries the status and review sentences, and the four facts stand once, in 42.

Run on the sixteen files (`runs/merged-12-*`): `kit24.py` 0 faults, `kit25.py` 0 faults, `kit15.py` 23 tests and 0 faults, `kit19.py` 0 faults, `quotes2.py` FAULTS 0, `heads.py` 121 found, `cross.py` the same 4 flags. No old sentence of KIT-24 is left (0 each). No mend is labelled as a word or a limit of Brandon's. `NOTES.md` names KIT-24. The whole result is in `CHECK-3.md`.

## Open after run 12

Nothing. A 0, B 0, C 0, D 0.

What follows is the sheet of the run before, kept as the record.

---

# CHECK of kit_rules_writer, run 11 (CHECK-2, after KIT-23)

Read Dec 2, 2026, 3:03 PM MT, on the files as mended on ruling KIT-23 (copy in `kit_checker/snap/rules-14/`). MEASURED: the sha256 of all 16 files are equal to the ones mailed (`runs/merged-11-sha256.txt`, `runs/merged-11-sha256-mailed.txt`); `kit/PROGRESS.md` is a432f146c715f68573db894a9f91eda32e62af330a64648c0c58555810713079 and `config/showcase.json` is 437056489465c8424f4a7f5bc509d7314b911aa7f925b3ef1656c008d9177f73; the other 14 files are as after KIT-22. Both json files parse; the config has its 172 keys.

The fact of KIT-23 is said rightly, in three lines and no other changed (`diff` of `snap/rules-13` and `snap/rules-14`; `runs/merged-11-kit19.txt`, the last part, 8 facts, 0 faults).
- `config/showcase.json` line 32, `plan.quotesCheckedAtNote`: `Lines 1 to 1200 of PLAN.md are the same at both commits. The commit that plan.commit names adds one last section to PLAN.md: his words of the afternoon of Dec 2, 2026. Project Planner measures that at the lay.` MEASURED: `PLAN.md` at 5cf695e2 has 1200 lines. `AGENTS.md` line 191 says the same.
- `config/showcase.json` line 2160, `kit.commitNote`: the sentence of KIT-15, point L, stands first (the first commit of the kit), and one sentence follows: `The fixes after Partner's check of Dec 2, 2026, are in the commit that follows the one plan.commit names.`
- `kit/PROGRESS.md` line 13, the line Kit: the same words after `laid at commit KIT_COMMIT`.
- The tokens: `KIT_COMMIT` once in `kit/PROGRESS.md` (line 13) and once in the config (line 2159); `PLAN_COMMIT` once, in the config alone (line 29).
- No line of the sixteen files says that `PLAN.md` is the same file at both commits or did not change after 5cf695e2, and none says that the kit is whole in its first commit (0 lines each). The lines of 01, 04 and 06 that say a quote is copied from `PLAN.md` at commit 5cf695e2 stay true, since lines 1 to 1200 stand.
- No line added or removed; no number entered but the 1200 of the ruling. `NOTES.md` line 64 names KIT-23.

Run again on the sixteen files (`runs/merged-11-*`): `kit19.py` 0 faults, `kit15.py` 23 tests and 0 faults, `quotes2.py` FAULTS 0, `heads.py` 114 found, `cross.py` the same 4 flags. The test of point L in `kit15.py` was changed with the ruling: it asked for the one sentence of KIT-15 alone and now asks that it stand first.

## Open after run 11

Nothing. A 0, B 0, C 0, D 0.

What follows is the sheet of the run before, kept as the record.

---

# CHECK of kit_rules_writer, run 10 (CHECK-2, after KIT-22)

Read Dec 2, 2026, 3:00 PM MT, on the files as mended on ruling KIT-22 (copy in `kit_checker/snap/rules-13/`). MEASURED: the sha256 of all 16 files are equal to the ones mailed (`runs/merged-10-sha256.txt`, `runs/merged-10-sha256-mailed.txt`); `AGENTS.md` is d91f07fe7eb74c53855527f9c82be02c8794be416dd746e86e762c1916cff0b0 and `kit/00-README.md` is 75f08eeb16dda9bb16c73575720c1a17d1756079d953a0b9c76d18c6a70cb900; the other 14 files are as in run 9.

D1 is closed. `AGENTS.md` line 209 (item 2) now says that the pick and the question are logged under `Open items` of `kit/PROGRESS.md`, and the answer by mail there too, beside its question, word for word, with its time and who answered; the item stays in the list, marked answered. Line 210 (item 3) gains `An answer of Partner is logged the same way.` `kit/00-README.md` line 28 names the heading (`under Open items`), and line 26 says that an answer of Partner stands there once it is logged under `Open items`. The heading `## Open items` stands at line 115 of `kit/PROGRESS.md`, which did not change (only the word none stands under the heading; KIT-22, point 4). Four lines changed and no other (`diff` of `snap/rules-12` and `snap/rules-13`); no line added or removed; no number entered. `NOTES.md` line 64 names KIT-22.

Run again on the sixteen files (`runs/merged-10-*`): `kit19.py` 0 faults, `kit15.py` 23 tests and 0 faults, `quotes2.py` FAULTS 0, `heads.py` 114 found, `cross.py` the same 4 flags, both json files parse.

## Open after run 10

Nothing. A 0, B 0, C 0, D 0.

What follows is the sheet of the run before, kept as the record.

---

# CHECK of kit_rules_writer, run 9 (CHECK-2, after KIT-19 and KIT-20)

Checked Dec 2, 2026, 2:46 PM MT, on the files as mended (copy in `kit_checker/snap/rules-12/`; MEASURED equal to the live `out/` by sha256 of every file). Files: `AGENTS.md` (241 lines), `kit/00-README.md` (88), `kit/10-KICKOFF.md` (182), `kit/PROGRESS.md` (172), `kit/CLOCK.json`, `kit/addenda/README.md`, `config/showcase.json` (2164).

The rulings tested: KIT-15 to KIT-18 again (the 23 tests of `tools/kit15.py`), KIT-19 (the route of his music files; the rule of taking them in has one home) and KIT-20 (the two lists of what stays with Brandon; the order of which file wins), with the run on the five lists (slots, template, his words, limits, the files against each other, the house rules, pointers, words). The prints are `runs/merged-8-*` and `runs/rules-table-8.txt`. The sha256 of all 16 files are equal to the ones the writers mailed (`runs/merged-8-sha256.txt`, `runs/merged-8-sha256-mailed.txt`).

## Open after run 9

| Kind | Open | Of these the lead's to rule |
|---|---|---|
| A. Breaks a house rule or his words | 0 | 0 |
| B. Contradiction between files, or with a ruling | 0 | 0 |
| C. A guess left to the Builder | 0 | 0 |
| D. Smaller | 1 | 1 |

- D1, the lead's to rule, does not hold the lay: `AGENTS.md` line 209, `Log an answer by mail word for word with its time in kit/PROGRESS.md`, and `kit/00-README.md` line 28, `once you have logged it word for word with its time in kit/PROGRESS.md`. Neither names the heading of `kit/PROGRESS.md` under which the answer is logged. The headings there are `Decisions made by the Builder` (line 97), `Notes from Brandon` (103) and `Open items` (115); none is named for an answer of Project Planner. The words are those of KIT-20, point 2, so the writer followed the ruling. What would mend it: half a sentence in `AGENTS.md` line 209 that names the heading, for example `under Open items, beside the question`.

Mended since run 8, each read in the file:
- D1 of run 8 (`config/showcase.json` line 1869, `reviews.whose`): it now points to `AGENTS.md`, Stop conditions, 3, where the words stand.
- D2 of run 8 (`kit/10-KICKOFF.md` lines 9, 38 and 174): each quote of the afternoon now names `research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt` with the date and the time. `runs/merged-8-quotes2.txt`: FAULTS 0.
- B1 of run 8 (the two lists), ruled in KIT-20, point 1. `AGENTS.md` line 213 (item 6) and `kit/10-KICKOFF.md` line 65 now hold the same 10 things in the same order (`runs/merged-8-kit19.txt`, 10 of 10 and 10 of 10): an account action; a number of ElevenLabs credits; his music files; the approval of a play review; the final resolution and the render host; the choices of the film; a run of the measurement page on his phones; the approval of a picture drawn in the build; his answer to a quality check; an open choice of his that the plan records. The closing sentence of item 6 stands with the clause `the quality check is asked as its rule says`. `You are asked for nothing else` stands after the list of `kit/10-KICKOFF.md`. `AGENTS.md` line 99 is equal to the line before the ruling.
- The fault of the run on KIT-19 (R9): `AGENTS.md` line 183, `kit/10-KICKOFF.md` line 174, `kit/PROGRESS.md` line 128 and `config/showcase.json` line 1922 now say `is silent or falls back as the rule of kit/06-ASSETS.md, Music and sounds, says`, as lines 86 of 07, 116 of 08 and 79 of 09 do.

Read and found right, not faults:
- KIT-20, point 1: the pointers of item 6 exist. Rule 3 of `HOUSE-RULES.md` at commit 7921650 of `studio-workflow` says that the build shows Brandon where it stands and asks when the limit is reached below 7; rules 18 to 27 of `shared/quality-bar.md` there stand under the heading `The quality check`. The writer cites the ground view pair as `kit/08-BUILD-ORDER.md`, Phase 0, step 18 and the line `Brandon receives`, not as lines 78 and 80: step 18 is line 78 of that file, under `## Phase 0` (line 56), and line 80 begins `Brandon receives`. The pointer holds.
- KIT-20, point 2: `kit/00-README.md` line 28 has the order as ruled (an answer of Project Planner under item 2, the newest first, once logged; then a ruling in `game-plan/LEAD-RULINGS.md`; then the plan file that owns the fact). Line 26 has the sentence on an answer of Partner under item 3. Line 37, the row of the table, names the same order. Line 48 still says `You never edit the plan`. No other file of the kit states the order: `AGENTS.md` lines 190, 191 and 209, 03 line 7 and 06 line 317 point to `kit/00-README.md`, Which file wins.
- `AGENTS.md` line 209 changed and is not named by KIT-20: one sentence added (log an answer by mail word for word with its time; where it then stands is Which file wins, 4). It says what line 28 of the order needs and agrees with it. `NOTES.md` line 67 names the change and the reason. For the lead to know; I count it no fault.
- The lines changed since run 8 are 11 and no other (`diff` of `snap/rules-11` and `snap/rules-12`): `AGENTS.md` 183, 209, 213; config 1922; `kit/00-README.md` 26, 28, 37; `kit/10-KICKOFF.md` 65, 174; `kit/PROGRESS.md` 128. No line added or removed.
- The numbers that entered with KIT-19 and KIT-20 (`python3 tools/newnum.py merged snap/pre19`): the time 2:30 PM, rule 3, rules 18 to 27, the score 7 of house rule 3, Phase 0, item and section numbers. No new limit.
- The line of the template that changed with KIT-20 (`runs/merged-8-template-new.txt` against `runs/merged-6-template-new.txt`): `kit/00-README.md`, template line 24, the fourth line of the order; `NOTES.md` line 67 names KIT-20, point 2.
- KIT-19 on these files: `runs/merged-8-kit19.txt`, 0 faults. The route of C1, the Music Plan put to him at 2:30 PM, the pointer to `kit/06-ASSETS.md`, Music and sounds; the rule itself is not repeated; `Music file` stays `None` (`kit/10-KICKOFF.md` lines 28 and 43).
- Both json files parse. The config has the same 172 keys as `keys.json`. No slot left; the tokens `KIT_COMMIT` (`kit/PROGRESS.md` line 13, config line 2159) and `PLAN_COMMIT` (config line 29) are the lead's to fill, as ruled.

What follows is the sheet of the run before, kept as the record.

---

# CHECK of kit_rules_writer, run 8 (CHECK-2)

Checked Dec 2, 2026, 2:36 PM MT, on the files as mended on rulings KIT-15 to KIT-18 (copy in `kit_checker/snap/rules-10/`; MEASURED equal to the live `out/` by sha256 of every file). Files: `AGENTS.md` (241 lines), `kit/00-README.md`, `kit/10-KICKOFF.md` (182), `kit/PROGRESS.md` (172), `kit/CLOCK.json` (21), `kit/addenda/README.md`, `config/showcase.json`.

The rulings tested: KIT-15 (Partner's check of the kit as laid at f4b345cf, points A to N, answers 4, 7 and 11, and P, Q, R), KIT-16 (who decides and who is asked), KIT-17 (the approval of a picture drawn in the build) and KIT-18. His words of the afternoon are tested against `lead/mail/p196/HIS-DEC2-AFTERNOON.txt` and `lead/mail/p196/PARTNER-KIT-CHECK.answer.txt`; the older quotes against `PLAN.md` at 5cf695e2. The prints, on the sixteen files laid together (`kit_checker/merged/`, each file MEASURED equal to the live `out/` by sha256, `runs/merged-6-sha256.txt`): `runs/merged-6-kc.txt`, `runs/merged-6-cross.txt`, `runs/merged-6-heads.txt`, `runs/merged-6-quotes.txt`, `runs/rules-table-6.txt`, `runs/merged-6-kit15.txt`, `runs/merged-6-template-new.txt`, `runs/merged-6-newnumbers.txt`, `runs/merged-6-afternoon-cite.txt`. The whole result is `CHECK-2.md`.

## Open after run 8

| Kind | Open | Of these the lead's to rule |
|---|---|---|
| A. Breaks a house rule or his words | 0 | 0 |
| B. Contradiction between files, or with a ruling | 1 | 1 |
| C. A guess left to the Builder | 0 | 0 |
| D. Smaller | 2 | 0 |

- D1. `config/showcase.json` line 1869, key `reviews.whose`: `His words of Dec 2, 2026, 2:07 PM MT, name review checks and no number of them (AGENTS.md, What you are making).` What is wrong: the part What you are making of `AGENTS.md` (lines 7 to 37) does not hold those words. They are quoted in Who decides and who is asked (line 206), and the review stop is Stop conditions, 3 (line 107). `kit/PROGRESS.md` line 129 says the same sentence and points to Stop conditions, 3. What would mend it: `(AGENTS.md, Stop conditions, 3)`, as `kit/PROGRESS.md` line 129 has it.
- D2. `kit/10-KICKOFF.md` lines 9, 38 and 174: the three quotes of his words of the afternoon (2:07 PM, `once we start building` to `my eyes.`; 2:00 PM, `Of course I'd want` to `whole budget`; 2:03 PM, `I'll be supplying` to `this product`). The words are exact and each has its date and time (`runs/merged-6-quotes.txt`). What is wrong: KIT-15 says that a quote of these words cites the file in the repo, and these three lines name no file and point to no line that does (`runs/merged-6-afternoon-cite.txt`: every other line of the kit that quotes them names the file, and the three keys of the config point to `AGENTS.md`). What would mend it: after each quote the file, as `AGENTS.md` lines 182, 183 and 206 do (`research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt`, message 5, 2 and 3), or one sentence near the top of the page that says where his words of that afternoon stand.
- B1, the lead's to rule, not the writer's: `AGENTS.md` line 99, `What only he can give is listed in Who decides and who is asked, 6. Every other question goes by 2 to 4 there and is never put to him in the chat.`, and `kit/10-KICKOFF.md` line 65, `You are asked for nothing else.` Item 6 of `AGENTS.md` (line 213) and the list of line 65 name eight things. Two more are put to him and are in neither list: his answer to a quality check (`AGENTS.md` line 85; `kit/10-KICKOFF.md` line 9 and the section on the quality check; `kit/07-QUALITY-BAR.md` line 131; `kit/08-BUILD-ORDER.md` line 183; `kit/shared/HOUSE-RULES.md`, rule 3) and the open choices of his that the plan records, of which the kit names the ground view (`kit/08-BUILD-ORDER.md` line 78; `kit/07-QUALITY-BAR.md` line 207; `kit/10-KICKOFF.md` line 180). KIT-18, point 6, leaves those lines as they are, so the two lists are short by them. A Builder that reads line 99 alone may think that the question of the quality check is not put to him. Proposal: item 6 and the list of line 65 gain two things: his answer to a quality check (rule 3), and the open choices of his that the plan records (`PLAN.md`, `## Open, for Brandon`), shown in a status and holding nothing.

Read and found right, not faults:
- The 23 tests of `runs/merged-6-kit15.txt` on these files: the split 18 and 18 (A) in `AGENTS.md` lines 79 and 85, `kit/10-KICKOFF.md` lines 32, 40, 125, 135 and 181, `kit/PROGRESS.md` line 135, the config and `kit/CLOCK.json`; the host (C) once in his words in `AGENTS.md` line 218 and the config; the push (D) in `AGENTS.md` lines 98 and 108 and the config; F in `AGENTS.md` line 105; the opening prompt (P) with the fields of `shared/openers.md`; the two addresses of KIT-16 the same in `AGENTS.md` lines 209 and 210 and the config; the eight things of item 6 the same in `AGENTS.md` line 213 and `kit/10-KICKOFF.md` line 65; KIT-18 points 3 and 4 in `AGENTS.md` lines 191 and 206 and `kit/10-KICKOFF.md` line 32.
- The numbers that entered since the kit as laid (`runs/merged-6-newnumbers.txt`): 18, 18, 60, the 28 calls, 2,560 and 3,000 credits of the ruled sentence, and Partner's `over 15 minutes twice` (his answer, point D). The others are times, rule numbers, step numbers and line numbers. No limit that he did not state.
- The lines of the template that changed (`runs/merged-6-template-new.txt`): each is a ruling of KIT-15 to KIT-18, and `NOTES.md` names the ruling.
- `kit/PROGRESS.md` line 13 (`KIT_COMMIT`) and the config lines 29 and 2153 (`PLAN_COMMIT`, `KIT_COMMIT`): tokens the lead fills, as ruled.
- The config has the same 172 keys as `keys.json`; both json files parse.

What follows is the sheet of the run before, kept as the record.

---

# CHECK of kit_rules_writer, run 7

Checked Dec 2, 2026, 1:36 PM MT, on the files as mended on ruling KIT-14 (copy in `kit_checker/snap/rules-7/`; MEASURED equal to the live `out/` by diff). Files: `AGENTS.md` (213 lines), `kit/00-README.md` (88), `kit/10-KICKOFF.md` (174), `kit/PROGRESS.md` (170), `kit/CLOCK.json` (16), `kit/addenda/README.md` (5), `config/showcase.json` (2124). Script output: `kit_checker/runs/rules-7.txt`; the cross-check on all writers' files together: `kit_checker/runs/merged-4-cross.txt` (0 faults).

## Open after run 7

Nothing. A 0, B 0, C 0, D 0.

- Ruling KIT-14 read. MEASURED by diff against the copy of run 6: one line differs, `AGENTS.md` line 5. It now says that Phase 0 copies `HOUSE-RULES.md`, `PERPLEXITY-FACTS.md` and `shared/` into `kit/shared/`, as `kit/08-BUILD-ORDER.md` line 59 does. It is a line of the template that changed; `NOTES.md` gives the reason under KIT-14. D1 of run 6 is mended.
- The script names `PERPLEXITY-FACTS.md` on that line as not found at 5cf695e2. That is right and not a fault: the lead lays it in `kit/shared/` (ruling KIT-13).
- The cold read (check 9) of `kit/10-KICKOFF.md`, `kit/PROGRESS.md`, `kit/CLOCK.json`, `kit/addenda/README.md` and `config/showcase.json` found no place where the Builder must guess and no sentence that contradicts another.

What follows is the sheet of run 6, kept as the record.

---

# CHECK of kit_rules_writer, run 6

Checked Dec 2, 2026, 1:31 PM MT, on the files as mended on ruling KIT-13 (copy in `kit_checker/snap/rules-6/`; MEASURED equal to the live `out/` by sha256 of every file). Script output: `kit_checker/runs/rules-6.txt`; the cross-check on all writers' files together: `kit_checker/runs/merged-3-cross.txt` (0 faults).

## Open after run 6

| Kind | Open | Of these the lead's to rule |
|---|---|---|
| A. Breaks a house rule or his words | 0 | 0 |
| B. Contradiction between files, or with the brief | 0 | 0 |
| C. A guess left to the Builder | 0 | 0 |
| D. Smaller | 1 | 1 |

- Ruling KIT-13 read. MEASURED by diff against the copy of run 5: three lines of the kit files differ. `kit/00-README.md` line 11 names `PERPLEXITY-FACTS.md` as the sixth file of `kit/shared/`; `AGENTS.md` lines 139 and 159 say `kit/shared/PERPLEXITY-FACTS.md`. The line of 00 is a line of the template that changed; `NOTES.md` gives the reason (ruling KIT-13).
- D1, the lead's to rule (the writer named it in its own mail): `AGENTS.md` line 5, the template's sentence, says `Phase 0 copies studio-workflow's HOUSE-RULES.md and shared/ into kit/shared/`. It does not name `PERPLEXITY-FACTS.md`, and `kit/08-BUILD-ORDER.md` line 59 now names three things to copy. The Builder follows the step of 08 and copies it, so nothing goes wrong; the two lines only differ in how much they list. What would mend it: the same three names in `AGENTS.md` line 5, or leave the template's sentence and let 08 hold.

What follows is the sheet of run 5, kept as the record.

## Run 5

Checked Dec 2, 2026, 1:28 PM MT, on the files as mended on ruling KIT-12 (copy in `kit_checker/snap/rules-5/`). Script output: `kit_checker/runs/rules-5.txt`.

## Open after run 5

Nothing. A 0, B 0, C 0, D 0.

- Ruling KIT-12 read: `AGENTS.md` line 191 says LR1 to LR518. MEASURED by diff against the copy of run 4: that one line of the kit files differs, and `NOTES.md` has one new line that says why.
- The script names LR518 as a ruling not found at 5cf695e2. That is as the ruling says: STATED by the lead in KIT-12, the row is laid with `game-plan/SOUND.md` in the commit that `plan.commit` names, and the lead's script tests it there. MEASURED at 5cf695e2: the last row of `game-plan/LEAD-RULINGS.md` is LR517. Not a fault of the writer; it stands open with the lead until the sound commit is laid (as `game-plan/SOUND.md` and `game-plan/sound/` do).
- No other line of the kit gives LR517 as the last row (rg over the merged kit: LR517 stands in 03 line 137, 05 line 186 and 07 line 45, each as the row of the pack pages).

What follows is the sheet of the run before, kept as the record.

## The run before:, run 3

Checked Dec 2, 2026, 1:17 PM MT, on the frozen files (copy in `kit_checker/snap/rules-4/`; MEASURED equal to the live `out/` by diff).
Files: `AGENTS.md`, `kit/00-README.md`, `kit/10-KICKOFF.md`, `kit/PROGRESS.md`, `kit/CLOCK.json`, `kit/addenda/README.md`, `config/showcase.json`.
Script output: `kit_checker/runs/rules-4.txt` (checks 1, 2, 3, 4, 7, 8), `kit_checker/runs/merged-2-cross.txt` (check 5, on all writers' files together).

## Open after run 3

| Kind | Open | Of these the lead's to rule |
|---|---|---|
| A. Breaks a house rule or his words | 0 | 0 |
| B. Contradiction between files, or with the brief | 0 | 0 |
| C. A guess left to the Builder | 0 | 0 |
| D. Smaller | 0 | 0 |

Nothing stands open on these seven files.

## The faults of run 2, each read again

| Fault of run 2 | State | Where |
|---|---|---|
| B1 Which file wins: his words in PLAN.md against the kit | mended (KIT-3 point 1) | 00-README lines 27, 28, 37 and the bullet A kit line and a quote of Brandon's disagree now say one thing; AGENTS line 191 points there and gives no order of its own |
| B2 KICKOFF: It stops for you nowhere | mended | KICKOFF line 9 names the QUALITY CHECK and a blocker |
| B3 counts of the game in the config | mended (KIT-3 point 2) | script: no count of the game in a value of the config |
| B4 AGENTS line 16 against the store release list | mended | line 16, four things, one sentence each |
| B5 KICKOFF Three lines against four | mended | line 35 says Four lines; the three bullets name four fields |
| B6 eight settled differences | mended (KIT-3 point 3) | `settled` holds 8 ids |
| C1 the ground view and the pair | mended (KIT-4 point 3, KIT-8) | AGENTS line 173, PROGRESS line 134, config `workingPicks.groundView` and `groundViewPair` |
| C2 config `keys` against the compiler's keys.json | mended | MEASURED: 172 entries, equal by key, file, what and tier; 0 differences |
| C3 the route for a picture approved in the build chat | mended (KIT-3 point 5, KIT-4 point 2) | AGENTS line 190; `keysNote`. KICKOFF line 58 is the template's own line to Brandon and stands |
| C4 play review 2 and sound | mended (KIT-3 point 8) | AGENTS line 107; KICKOFF line 66 |
| D1 KIT_COMMIT | not a fault (KIT-3 point 6) | once in PROGRESS, once in config `kit.commit` |
| D2 long sentences | mended | script: no sentence over 45 words left in these files |
| D3 words of a working value | mended | AGENTS lines 73, 95, 96, 98, 120, 159: each number carries the label on its own line |
| D4 under 50 MB | mended | AGENTS line 159 |
| D5 PROPOSAL labels | mended | AGENTS lines 30, 31, 33 |
| D6 the sparse clone | mended | AGENTS line 195, the label UNKNOWN on the two commands |

## The rulings since run 2, each read in these files

- KIT-4 point 1: `stack.renderer` is `PixiJS 8 on WebGL 2`; AGENTS line 168 and the config note say WebGPU is not built. No other line of the kit names WebGPU but 05 line 16, in the same words.
- KIT-4 point 2: `keysNote` gives the fields of an entry for a picture approved in the build chat and the state words; AGENTS line 190 gives the same fields.
- KIT-4 point 4: `PLAN_COMMIT` stands once, in `plan.commit`; `plan.quotesCheckedAt` is 5cf695e2; `plan.soundData` is `game-plan/sound/`; the wording on `game-plan/SOUND.md` is the ruling's in AGENTS line 183.
- KIT-4 point 5: the ElevenLabs wording is the ruling's in AGENTS line 182 and `sound.note`.
- KIT-4 point 6, KIT-7: save codes and the case of Play review 1 in AGENTS line 107, `reviews.blockCarries` and KICKOFF line 63; KICKOFF says The game has no hidden menu.
- KIT-8: `workingPicks.groundView` holds the sentence He had not said flat or tilted when this kit was written.
- The opening prompt in KICKOFF equals the brief's section 9 character for character (script, section h).
- Check 3: every passage in double quotation marks that is not the template's own is an exact part of `PLAN.md` at 5cf695e2 with the date and time of its section. The new quote in AGENTS line 173 is `PLAN.md` line 630, in the section of about 12:30 AM MT, Nov 30, 2026.

---

# The earlier sheet, kept as the record

# CHECK of kit_rules_writer, run 2

Checked Dec 2, 2026, 12:50 PM MT, on the files as they stood then (copy in `kit_checker/snap/rules-2/`).
Files: `AGENTS.md`, `kit/00-README.md`, `kit/10-KICKOFF.md`, `kit/PROGRESS.md`, `kit/CLOCK.json`, `kit/addenda/README.md`, `config/showcase.json`.
Script output: `kit_checker/runs/rules-2.txt` (checks 1, 2, 3, 4, 7, 8) and `kit_checker/runs/rules-2-cross.txt` (check 5). Checks 6 and 9 are a reading.

## Count by kind

| Kind | Count | Of these the lead's to rule |
|---|---|---|
| A. Breaks a house rule or his words | 0 | 0 |
| B. Contradiction between files, or with the brief | 6 | 3 (B1, B3, B6) |
| C. A guess left to the Builder | 4 | 2 (C2, C3) |
| D. Smaller | 6 | 1 (D1) |

## What passes (MEASURED by the scripts)

- Check 1: no `<FILL` in any of the seven files. `KIT_COMMIT` stands in `kit/PROGRESS.md` line 13 and also in the config (D1).
- Check 2: no heading of the template is gone. Template lines changed: AGENTS.md 12 fixed and 5 slot lines, 00-README.md 3 and 2, 10-KICKOFF.md 3 and 2, PROGRESS.md 4 and 1, CLOCK.json 1 slot line. I read each: every one is the template line with a sentence added, a kind tag rewritten for this project, or a change that NOTES.md names (points 3, 8, 13, 14 and the section Where the template did not fit). No template rule is dropped.
- Check 3: every passage in double quotation marks that is not the template's own is an exact part of `PLAN.md` at 5cf695e2, and the date and time on its line are those of its section (AGENTS.md 10, 10-KICKOFF.md 5, PROGRESS.md 1). The eight `hisWords` of `settled` and the two of `quality` and `sound` in the config are exact, and each `planLine` is the line found. The readings [kid = kit] and [11 labs = ElevenLabs] are those of `PLAN.md` line 1067.
- Check 4: no hour box on a phase; no cap on rounds, QA passes, takes or agents. The 36 hours stand with his words of 10:48 AM MT. Every other number is a working value equal to the brief's table, a house rule cited by number, a measurement carried from the brief with its label, or the template's own line.
- Check 5: the opening prompt equals brief section 9 character for character and has the fields of the BUILD MODE opener in their order. The 15 unit ids, the 7 phase names, the three approval lines, the four export names, `quality` 9, 7, 36, `sound.elevenLabsCredits` 0, `CLOCK.json` 36 and `2026-12-02`: all equal the brief. Every value of `film` is null. Both JSON files are valid. Every dotted config key the six text files name exists in the config.
- Check 7: every repo path, LR number, setting name and section named exists at 5cf695e2 or is a path the lead lays or the build makes. `game-plan/README.md` has the label `Reading the files:` at line 101 and the heading `## Working picks he can overrule`.
- Check 8: no em or en dash, no exclamation point outside his words, no character outside ASCII that the template file lacks, every time in MT.
- KIT-1 and KIT-2 points 1 and 2 are carried (three part states; `pipeline/OVERRIDES.tsv` named the same way in AGENTS.md, 00-README.md and PROGRESS.md; the typeface in the newer wording; `references/working/` and `references/items/`; no write to `references/approved/`).

## B. Contradictions

B1. `kit/00-README.md` lines 25 to 29 against line 47 and `AGENTS.md` line 190. The lead's to rule.
  The words: line 23 `The first that covers the topic wins`; line 27 `3. The kit`; line 28 `4. For what the game is, the plan, in this order: Brandon's words in PLAN.md`; line 47 `A kit line and a quote of Brandon's in PLAN.md disagree: that is a fault in the kit. Follow his words`.
  What is wrong: by the numbered order a kit line (place 3) beats his words in PLAN.md (place 4). Line 47 says the opposite. A Builder that reads only the order follows the kit.
  What would mend it: one order. Either his words in PLAN.md stand above the kit in the list, or line 27 says `except where line 47 applies`. The writer named this choice in its mail (5c, 5d).

B2. `kit/10-KICKOFF.md` line 5 against its own lines 123 to 125 and `AGENTS.md` lines 101 to 109.
  The words: `It stops for you nowhere.`
  What is wrong: the build stops for him at a QUALITY CHECK (stop condition 2; quality-bar rule 18: stop quality work, do not render the final film) and at a blocker. The brief's words are narrower: nowhere for plays 1 and 2.
  What would mend it: `It does not stop for you at play reviews 1 and 2.` and one clause that a QUALITY CHECK, if one comes, asks for his answer (the section below).

B3. `config/showcase.json` lines 184 to 589, `covers`, against `AGENTS.md` line 43 and NOTES.md (Where the template did not fit, first point). The lead's to rule.
  The words: `10 regular enemies, 2 named elites, 3 giants, 6 bosses, its lord, its 10 levels` (eight times), `the nine mounts, the six mutation lines of three stages`, `The 18 weapons, their evolved forms, the 6 fusions, the 12 relics`.
  What is wrong: these are numbers of the game typed into a kit file. They are copied from the table of brief section 5. Brief section 1 and AGENTS.md line 43 say a number of the game is never typed, and the writer left them out of AGENTS.md for that reason.
  What would mend it: the same words without the counts, with a pointer to `game-plan/README.md`, `## The plan in brief`. Or the lead rules that the brief's counts may stand in the config.

B4. `AGENTS.md` line 16 against line 201.
  The words: line 16 `For stage 2, the store release, built in this build and not shown in the showcase:`; line 201 `The store release is stage 2 and is not built here.`
  What is wrong: line 16 can be read as the store release being built in this build.
  What would mend it: line 16 as `Built in this build for stage 2 (the store release) and not shown in the showcase:`.

B5. `kit/10-KICKOFF.md` line 31 against lines 33 to 35.
  The words: `Three lines of it are not your words`.
  What is wrong: the three points below name four lines of the prompt (Review stops, ElevenLabs budget, Final resolution, Render host).
  What would mend it: `Four lines`, or no count.

B6. `config/showcase.json`, `settled`, against brief section 7. The lead's to rule.
  The words: eight entries; the two beyond the brief are `mutation-names` (PLAN.md line 433) and `round3-effects` (PLAN.md line 289).
  What is wrong: brief section 7 names six settled differences and puts the Round 3 effects under rejected directions. The eight equal `approved_set_compiler/SETTLED-DIFFERENCES.md`. On a settled point the kit beats an approved picture, so the list must be the one the lead rules.
  What would mend it: the lead's word on the eight. If a ruling APPROVED-1 already gives it, I have not been sent it.

## C. A guess left to the Builder

C1. The ground view (KIT-2 point 3). `AGENTS.md` does not carry it at all; `kit/PROGRESS.md` line 134 and the config (`workingPicks.groundView`) carry it without the path of the pair.
  What is wrong: the Builder is told to attach the pair in its first status and cannot find it. KIT-2 says to name the pair by the paths that PLAN.md or LEAD-RULINGS.md give; neither gives a path (MEASURED: `git grep ground/pair` in `PLAN.md` and `game-plan/` at 5cf695e2 prints nothing). MEASURED in the tree at 5cf695e2: three files in `references/drafts/round-6/extra/ground/pair/` (D1 Flat, D2 Tilted, Pair Flat and Tilted). The sparse clone does not check that folder out. AGENTS.md also does not say what KIT-2 says of the land paintings: LA1 to LA8 are approved for colour, materials and props, and their tilt is not built unless he says so.
  What would mend it: one line in AGENTS.md (What is fixed, or The planning record) with the working rule in the words of KIT-2, LR230 cited, and the folder of the pair; the same folder in PROGRESS.md line 134 and in the config.

C2. `config/showcase.json`, `keys`: an empty list. The lead's (the lay).
  What is wrong: stop condition 1 (`every image named in keys exists`) passes on an empty list, and AGENTS.md line 19 says there are as many approved pictures as `keys` lists.
  What would mend it: the lead makes `KEYS_READY` and runs `build_config.py` when the approved set is final. I check the result against `keys.json` then.

C3. `AGENTS.md` line 189: `ask Project Planner for an addendum`. The lead's to rule (the words are those of KIT-2).
  What is wrong: a build chat has no line to Project Planner. It would have to guess how to ask.
  What would mend it: the route in words, for example: say it in the status under For Brandon to decide and send Partner one line (house rule 22).

C4. Play review 2 and sound: `AGENTS.md` line 107, `kit/10-KICKOFF.md` lines 44 and 62, config `reviews.stops`.
  The words: `the first finished land, with its art, effects and sound`.
  What is wrong: with ElevenLabs at 0 and no music supplied, the land may have no sound file when it is whole. The Builder must guess whether play review 2 waits for sound. AGENTS.md line 63 and line 183 say sound never holds a gate, but a play review is not called a gate anywhere.
  What would mend it: one clause at stop condition 3: play review 2 is delivered with the sound that exists, and never waits for sound.

## D. Smaller

D1. `config/showcase.json` line 1075: `"commit": "KIT_COMMIT"`. My check 1 allows the token only in `kit/PROGRESS.md`. The lead's: either it is replaced at the lay in both places, or the config key goes.
D2. Sentences over 45 words: `AGENTS.md` line 25 (46 words), line 141 (48 words); `kit/10-KICKOFF.md` line 5 (53 words). Split each.
D3. The required words of a working value. `AGENTS.md` line 120 has them in the plural (`Both numbers are working values, ... may change them`), and lines 95 to 98 rest on the one sentence of line 93. The sense is right. A line quoted alone into an agent's brief loses the label.
D4. `AGENTS.md` line 159 `No file over repo.maxFileMb MB (50` against the brief and the config note `under`. A file of exactly 50 MB passes one and fails the other. Say `under` in both.
D5. `AGENTS.md` lines 30, 31 and 33, in the list of what is fixed, are rules of Project Planner with no label, beside lines that are his words. Label each PROPOSAL of Project Planner, as stop condition 3 does for the play reviews.
D6. `AGENTS.md` line 194, the sparse clone: NOTES.md point 10 says the two commands beyond the brief are UNKNOWN until Phase 0. The file does not say so. Add the label and that Phase 0 proves them.

## Added by the writer, and what carries it

| Added | Carried by |
|---|---|
| AGENTS.md, section The planning record | brief section 6 (carried measurements, last point), KIT-1, KIT-2 |
| AGENTS.md, section The film and the chat | brief section 4 |
| AGENTS.md, the floor list | brief sections 4 and 5; put together by the writer (NOTES.md 11) |
| 00-README.md, place 4 in Which file wins, and line 47 | not in the brief; see B1 |
| 00-README.md, Vocabulary rows | brief sections 4 to 7, the plan; the row L is `game-plan/BALANCE-feel.md` line 19 |
| 10-KICKOFF.md, three approval prompts, section The film | brief sections 5 and 9 |
| PROGRESS.md, Kit and Plan lines, three review states, For Brandon to decide | brief sections 3, 5, 6 |
| config keys beyond the brief's list (NOTES.md 7) | writer's choice, logged; the windows equal brief 5a |
| config `seed` 20261202, export names `screenshot` and `storeCapture` | writer's picks, labelled as such in the config |

## For the lead, not the writer's

- Quotation marks that the template itself carries round section names and labels (`"Which file wins"`, `"Never"`, `"Read first"`, `"Review"`, `"Build"`, `"Sound"` and others: 15 in AGENTS.md, 1 in 00-README.md). They are the template's sentences, kept as the brief asks. They stand against the rule that quotation marks hold his words alone. The writer put code marks in the lines it added.
- The brief says one contact sheet; the compiler's folder holds six (`contact-sheet-1.jpg` to `-6.jpg`). This writer's files say six. I hold the other writers to six.
