# CHECK-3 of the kit, after KIT-24 (run 12)

Read Dec 2, 2026, 3:58 PM MT, on the 16 files of the five writers' `out/` folders as they stood when KIT-25 came (3:48 PM MT; laid together in `kit_checker/merged/`). Ruling: `lead/mail/p196/KIT-24.sent.txt`, its last paragraph, points 1 to 7, and KIT-25. The prints are `runs/merged-12-*`.

## Faults

0. A 0 (his words or a house rule), B 0 (contradiction between files), C 0 (a guess left to the Builder), D 0 (smaller). The scripts count 0 (`kit24.py`, `kit25.py`, `kit15.py`, `kit19.py`, `quotes2.py`); every changed line was also read by hand.

Four remarks stand below, under For the lead to rule. I count none of them as a fault.

## The files read

The sha256 of the 16 files are equal to the 16 of KIT-25 (`runs/merged-12-sha256.txt` against `runs/merged-12-sha256-mailed.txt`: no difference).

```
aed81a11978330210e8df936590be8cc44415d0c241a74b4154a07a46d96b8e4  AGENTS.md
75f08eeb16dda9bb16c73575720c1a17d1756079d953a0b9c76d18c6a70cb900  kit/00-README.md
89866a0603f20c4e9748267ce8db39b01a8f6aa691916d4e2ed375c2246928f3  kit/01-BRIEF.md
2248abb190886be16cf560e6da3a61879124c7d7a703cee352b71b98c3b64b76  kit/02-SUBJECT.md
4a9185a4bfc85ebee1f5a5edb2f84826835faf0a7f9b958a14e5678c24b415ca  kit/03-METHOD.md
10488288c63316a5db3b03434e7b2c38131e0619b635c1578cd51b0301fff748  kit/04-LOOK.md
bff68fd13fdbb6f6b2df1e0f8cf3f3d5b6c5e1383875ecc02ffe7f450c4bdaca  kit/05-ARCHITECTURE.md
9065d0c6b2899e34302da34c86e820ed15db5a6b67a65f4194e8fc395a6fcffd  kit/06-ASSETS.md
f2f40f4dd37d5a5840dbeff85a64572570604f483eab2ccc52236c31c57959f2  kit/07-QUALITY-BAR.md
3e589cd9dd1118047c96911f173610fb2ee0e0fd95bf82523d23503dc52b97b5  kit/08-BUILD-ORDER.md
8552b4d4f34183255779e20cd359ac2f31b202ce596d9f5999cd788dc28d18cc  kit/09-QA-GAUNTLET.md
364103375eeaec804525b06fad25e45b3d90c9db301eb0745aad5b6553db0090  kit/10-KICKOFF.md
39bc6829e148890253814ee1dc4288a252f36c54743fd0dcf3ce3ce8affb71fb  kit/PROGRESS.md
77a4623d8843adf1063bd7eaf3732102cd65f8d6430e8acb326aa35cb5b15c87  kit/CLOCK.json
f5749da9189915c11f881a42069ba7320ad3da8aaf1ad29cd18a1e62a75c4830  kit/addenda/README.md
dd4edc02808a03f2ed7756a168f0fc7ccc95189bc3148833889606b6983ec74f  config/showcase.json
```

Against the repo at 1bae1818 (`kit25.py`, part a): 9 files changed, 7 are the same (`config/showcase.json` and `kit/PROGRESS.md` compared but for the two tokens). 49 lines are added or changed: `AGENTS.md` 107, 108, 119, 125, 219, 220 (new), 222, 228, 229, 235; `config/showcase.json` 1870, 2033, 2055, 2061, 2063 to 2071 (new), 2073, 2169; `kit/01-BRIEF.md` 14; `kit/05-ARCHITECTURE.md` 151, 221, 222, 225; `kit/06-ASSETS.md` 342, 374 (new); `kit/08-BUILD-ORDER.md` 13, 24, 38, 39, 67, 74, 125; `kit/09-QA-GAUNTLET.md` 94; `kit/10-KICKOFF.md` 32, 42, 57, 178; `kit/PROGRESS.md` 13, 15, 17 (new), 133, 137. In the config 6 leaves changed and 7 were added (the seven keys of `hosting.workingCopy`), none removed (`runs/merged-12-config-keys.txt`). Each of the five writers' `NOTES.md` names KIT-24.

## Point by point

1. M1 to M6 stand in every place named, and no old sentence is left. PASS.
   - Old sentences, 0 each in the 16 files: asked of Brandon first; asked of him first; asked to confirm; No other host stands in for it without the words in anything a visitor is given.
   - The 11 sentences that hold screenshots and a short clip were read (`AGENTS.md` 107, 119, 229; config 1870, 2073; 05 line 151, 221; 08 line 24, 38; `kit/10-KICKOFF.md` 57, twice): each says it only for the case that no working copy is up or none can be published, and each says that the reason is given.
   - M1: `AGENTS.md` 108, config 2033 (`working.pushRetryNote`), 08 line 13. Partner's sentence is word for word in all three, with the narrowing (an ElevenLabs call, the spend he budgets) and the sentence on generated pictures and clips. In the config note the sentence follows the stop sentence, since that note never held the status sentence.
   - M2: `AGENTS.md` 235 and 06 line 374 (and 342).
   - M3: `kit/10-KICKOFF.md` 32.
   - M4: 01 line 14, `kit/10-KICKOFF.md` 178, `kit/PROGRESS.md` 133; rule 50 confirmed in 08 line 125.
   - M5: `AGENTS.md` 222, config 2061, 05 line 221, 08 line 74; the quote of PERPLEXITY-FACTS with the sentence after it in `AGENTS.md` 228, 05 line 222, 08 line 74.
   - M6: every fact of the ruling is found, and every named place holds its facts (`AGENTS.md` 107, 119, 125, 219, 220, 229; `kit/10-KICKOFF.md` 42, 57; `kit/PROGRESS.md` 17, 137; the config; 08 lines 24, 38, 39, 67, 74; 09 line 94, H5; 05 lines 151, 221, 225). `hosting.workingCopy` exists and holds no address; `hosting.liveAddress` and `hosting.workingReviewPage` are null; no new address stands in the kit.
   - ALSO: `kit.commitNote` of the config and line 13 of `kit/PROGRESS.md` name the two commits of the fixes.
2. Lines 21 to 32 of `kit/10-KICKOFF.md`. PASS. Lines 21 to 31 are byte for byte as at 1bae1818 (11 of 11). Line 32 is the old line with the one old sentence replaced by the three of M3, and nothing else.
3. No two files disagree. PASS.
   - The working copy: private to his organization, for his play at the play reviews, address in a status only, in nothing delivered, taken down when the Vercel address exists, meets no gate line: the same in `AGENTS.md`, the config, 05, 08, 09, `kit/10-KICKOFF.md` and `kit/PROGRESS.md` (`runs/merged-12-workingcopy.txt`, 46 sentences read).
   - The spend route: one, to Partner, the same in `AGENTS.md` 222, config 2061, 05 line 221, 08 line 74.
   - The music exception: no file contradicts it (`runs/merged-12-licence.txt`, 84 sentences read).
   - A paid call: said in `AGENTS.md` 108, config 2033 and 08 line 13 alone, in the same words.
   - The mark on MO1-1 (KIT-25): the reason holds (`kit25.py`, part d). `PLAN.md` at 5cf695e2 names it at line 1132 under the heading Open, for Brandon (line 1109); `game-plan/README.md` line 125 under Still Brandon's to decide; `kit/10-KICKOFF.md` 180 under Things only you decide; `kit/PROGRESS.md` 135 under For Brandon to decide. Both lists cover the mark. No line that names MO1 says that anybody is asked, and the mark did not change since 1bae1818.
   - The choices c1 to c6 of the writers: none contradicts another file.
4. His words of Dec 2, 2026, 2:03 PM MT. PASS. Message 3 of `lead/mail/p196/HIS-DEC2-AFTERNOON.txt` is 81 characters, all plain ASCII. 9 passages hold it whole, every character the same: `AGENTS.md` 183, 235; config 1912; 01 line 76; 03 line 168; 06 lines 335, 374; 08 line 116; `kit/10-KICKOFF.md` 174. A part 0, inexact 0. `AGENTS.md` 235 and 06 line 374 carry the date, the time, the file and message 3. The file is byte for byte the one in the repo at 1bae1818.
5. The json files and the tokens. PASS. Both parse. `KIT_COMMIT` once in the config (line 2168) and once in `kit/PROGRESS.md` (line 13); `PLAN_COMMIT` once, in the config (line 29). The config has its 172 keys, equal to `keys.json`.
6. The earlier tests on the changed files. PASS. `kit15.py` 23 tests, 0 faults; `kit19.py` 0 faults; `quotes2.py` FAULTS 0; `heads.py` 121 found (114 before); `cross.py` the same 4 flags as before, none a fault; `rules.py` as before; `newnum.py`: the new numbers are times (3:32, 3:40, 2:03) and numbers of rules, steps and points, no new limit; `tmplnew.py`: 2 lines of the template newly changed, the licence line of `AGENTS.md` (the exception of M2 on the same line, as ruled) and Review page: none of `kit/PROGRESS.md` (choice c3). The pointers of the changed lines all resolve (`kit25.py`, part e).
7. No mend is labelled as a word or a limit of Brandon's. PASS. The changed lines hold 2 new passages in double quotation marks, both his words of 2:03 PM MT. Every mend is labelled Partner or Project Planner. `PARTNER-KIT-CHECK-2.answer.txt` is cited by its repo path once in each of the 9 changed files. See remark (a).

## For the lead to rule (no fault counted)

- (a) `AGENTS.md` 219 (kit_rules_writer): the mark (his words, above), which stood there before KIT-24, now closes the sentence that also holds Partner's words in anything a visitor is given; the next sentence names Partner's reading. 05 line 221 (kit_method_writer) does the same inside one pair of brackets. `hosting.host` of the config and 08 line 74 have no such mark. A mend, if wanted: (Partner's reading, below) after a visitor is given.
- (b) `AGENTS.md` 125 says the working review page is published at Phase 0 and at every gate and is on the private working copy until his Vercel project exists; line 220 publishes the working copy of the game for a play review, and the first is at the end of Phase 1. It is the seam of choice c2 at its other end. Line 220 speaks of the game, so I read no contradiction.
- (c) `kit/10-KICKOFF.md` 57 carries the status and the review sentences; the four facts for Brandon and the label stand once, in line 42.
- (d) Partner's answer of 3:40 PM MT is named in 11 lines of 4 files (`AGENTS.md` 107, 108, 220; config 1870, 2033, 2070; 05 lines 151, 221; 08 lines 13, 24, 74) and its file `PARTNER-KM-1.answer.txt` is cited in none. KIT-24 asked for the first file alone.

## To lay with the kit

At 1bae1818 the repo holds neither `research/round7/lead/mail/p196/PARTNER-KIT-CHECK-2.answer.txt` (cited by 9 kit files) nor `PARTNER-KM-1.answer.txt` beside it (git ls-tree). KIT-24 says both will stand there. The earlier lay items stand as in `CHECK-2.md`.

## Tests changed with the ruling

- `kit15.py`: B2 (the status sentence, now with the working copy), C2 (in anything a visitor is given), C4 (a question of spend goes to Partner), the Notes of the opening prompt (the three sentences of M3), the label of rule 50 (Partner confirmed it).
- `kit19.py`: the commit note of KIT-23 (first check and second check, with the cited file in line 13 of `kit/PROGRESS.md`).
- `kit24.py`, `kit25.py`, `chg.py`: new. The patterns of `kit24.py` were set after reading each line (the voice of each file differs: `AGENTS.md` commands, 01 names his words of Dec 1 before the colon, 08 line 13 puts the record file inside the label of the guard).

## What I could not test

- Partner's mails against Partner's chat: I read the lead's files alone.
- Whether the build chat can publish a private working copy, and what private costs on Vercel.
- That the commit of the lay holds these 16 files: it is not made yet.
