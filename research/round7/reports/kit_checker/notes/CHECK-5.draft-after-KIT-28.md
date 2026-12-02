# DRAFT, not mailed: CHECK-5 on the state after KIT-28 alone (run 14). Stopped by KIT-29b at 4:16 PM MT; KIT-30 changes the same places again.

Read Dec 2, 2026, 4:17 PM MT, on the 16 files of the five writers' `out/` folders after kit_rules_writer (4:11 PM MT) and kit_order_writer (4:13 PM MT) reported on KIT-28 (laid together in `kit_checker/merged/`; the two writers' files in `kit_checker/snap/rules-17/` and `kit_checker/snap/order-10/`). Rulings: `lead/mail/p196/KIT-28.sent.txt`, its last paragraph, and KIT-29. Compared against my snapshot of run 13 (`kit_checker/snap/pre28/`, the files of CHECK-4). The prints are `runs/merged-14-*`.

Rule 1 of KIT-28 kept: I did not open or print the paragraph. No sheet, print, script or mail of mine holds a word of it past its first four words, and none holds a figure of it. See The paragraph and my scripts, below.

## Faults

0. A 0, B 0, C 0, D 0. `kit28.py` counts 0 on these files (35 facts) and 14 on the files of CHECK-4 (`runs/merged-13-kit28-before.txt`).

## The files read

The four changed files are equal to the four sha256 of KIT-29 and of the writers' mails (`runs/merged-14-sha256-mailed.txt`). The other 12 have the sha256 of CHECK-4 (`runs/merged-13-sha256.txt`).

```
2ef34b4c7a7cfe82d22141b873c931a94db6aff877792adf03824f224bb1e41d  AGENTS.md
75f08eeb16dda9bb16c73575720c1a17d1756079d953a0b9c76d18c6a70cb900  kit/00-README.md
89866a0603f20c4e9748267ce8db39b01a8f6aa691916d4e2ed375c2246928f3  kit/01-BRIEF.md
2248abb190886be16cf560e6da3a61879124c7d7a703cee352b71b98c3b64b76  kit/02-SUBJECT.md
4a9185a4bfc85ebee1f5a5edb2f84826835faf0a7f9b958a14e5678c24b415ca  kit/03-METHOD.md
10488288c63316a5db3b03434e7b2c38131e0619b635c1578cd51b0301fff748  kit/04-LOOK.md
bff68fd13fdbb6f6b2df1e0f8cf3f3d5b6c5e1383875ecc02ffe7f450c4bdaca  kit/05-ARCHITECTURE.md
9065d0c6b2899e34302da34c86e820ed15db5a6b67a65f4194e8fc395a6fcffd  kit/06-ASSETS.md
f2f40f4dd37d5a5840dbeff85a64572570604f483eab2ccc52236c31c57959f2  kit/07-QUALITY-BAR.md
240d0504a197c77b9614bdfd6a8335b5afea1088be1d5cf4272cd8a6589d3cc1  kit/08-BUILD-ORDER.md
8552b4d4f34183255779e20cd359ac2f31b202ce596d9f5999cd788dc28d18cc  kit/09-QA-GAUNTLET.md
364103375eeaec804525b06fad25e45b3d90c9db301eb0745aad5b6553db0090  kit/10-KICKOFF.md
686fb1d63a3ced7ce7d34182866b648965b47560381a0b1a25a558156cfc6256  kit/PROGRESS.md
77a4623d8843adf1063bd7eaf3732102cd65f8d6430e8acb326aa35cb5b15c87  kit/CLOCK.json
f5749da9189915c11f881a42069ba7320ad3da8aaf1ad29cd18a1e62a75c4830  kit/addenda/README.md
64f888204eebe5874c6ccb39b9152edbdc507354d1153deabdbef9edf36b1939  config/showcase.json
```

## The tests of KIT-28

- R1, `AGENTS.md` 5: the sentence of the ruling stands after the words does not hold the start., exactly; line 5 differs from CHECK-4 by that one insertion; no other line of `AGENTS.md` differs, and it has as many lines as before.
- R2, `kit/PROGRESS.md` 12: exactly the line of the ruling; no other line differs.
- R3, config `kit.sharedRulesNote`: exactly the value of the ruling; the key stands right after `sharedRulesCommit` (still 7921650). The config parses and holds 1503 leaves: one key added, none removed, none changed. With that key taken out it equals the config of CHECK-4, keys in the same order. One line added (2171) and no other differs. The 172 keys of the approved set are as before.
- O1, `kit/08-BUILD-ORDER.md` 59: the old line, its three sentences, and after them exactly the text of the ruling, with the code marks as written.
- O2, `kit/08-BUILD-ORDER.md` 81: the old line with the words replaced as ruled, nothing else. Lines 59 and 81 differ and no other; as many lines as before.
- The other 12 files are byte for byte the files of CHECK-4. `kit/CLOCK.json` parses. `KIT_COMMIT` once in the config and once in `kit/PROGRESS.md`; `PLAN_COMMIT` once, in the config.
- The note exists on this machine: `lead/mail/p196/PARTNER-FACTS-PARAGRAPH.note.txt`, 1741 bytes. It is cited once in the 16 files, in 08 line 59.
- The first four words of the paragraph stand twice in the 16 files, both in 08 line 59, where KIT-28 puts them. They stood nowhere in the files of CHECK-4.
- No passage in double quotation marks is new or gone in the three changed md files. No added sentence calls the ruling a word or a limit of Brandon's: 08 line 59 says Partner's ruling, not words of Brandon's; `kit/PROGRESS.md` 12 and the config say Partner's word.
- The pointers of the added sentences resolve: step 2 of Phase 0 is line 59 of 08; `AGENTS.md` has the heading Git, and its line 157 says Never force push or rewrite pushed history.
- Each of the two writers' `NOTES.md` names KIT-28.

## The scripts again

`kit24.py` 0 faults; `kit25.py` 0; `kit26.py` was the test of one ruling and is not run again (its lines did not change: see the line compare above); `kit15.py` 23 tests, 0 faults; `kit19.py` 0; `quotes2.py` FAULTS 0; `heads.py` 124 found (121 before); `cross.py` the same 4 flags as before, none a fault; `rules.py` the same print as run 13; `newnum.py`: the new numbers are the time 4:02, the 0 that the grep prints and the 08 of a file name, no limit; `kc.py`: the print differs from run 13 in the changed lines and their pointers alone, and in the example path beside bare names.

`tmplnew.py`: 1 line of the template newly changed, the gate of Phase 0 in 08 (template line 41, now with the words the account paragraph left out). It is the mend O2 of the ruling. No fault counted; a changed fixed line of the template is the lead's to know.

Read by hand: the 19 sentences on the copy of the shared rules (`runs/merged-14-sharedcopy.txt`) and the sentences that hold account or figure. No file says that `kit/shared/` is the whole of studio-workflow at 7921650, and no file tells the Builder to compare the copy with studio-workflow. `AGENTS.md` 5 and 139, the config, `kit/PROGRESS.md` 12 and 08 lines 59 and 81 agree.

## MEASURED in the repo, with counts alone

`runs/merged-14-repo-counts.txt` (git grep -c and git log; no line of the file printed):
- `kit/shared/PERPLEXITY-FACTS.md` holds the four words in the tree of one commit, 1bae1818 (1 line); in the trees of 291981f5, f4b345cf and 540d55cd the file stands without them. So the sentence It stood in one earlier commit of this repo holds, if the mend commit follows 1bae1818.
- At 1bae1818 no other file of the tree holds the four words.
- One heading of that file begins with `## Vercel plan`; none is that line alone. This is the remark of kit_order_writer that the lead let stand. I read it as no fault: the Builder finds the paragraph by its first words, and the proof of step 2 is a grep for them, not for the heading.

## The paragraph and my scripts

- No file of my folder held the four words before this run (grep -rl, names alone: none). Now they stand in four prints of run 14, each time inside the sentence of the ruling for 08 line 59, and in `kit28.py`, which holds them to count them.
- Two of my scripts read files of studio-workflow that hold the paragraph: `kit15.py` (`PERPLEXITY-FACTS.md`, for test C8) and `quotes2.py` (every md and json file, for the passages the template quotes). Both now drop the paragraph as they read (from the line that begins with the four words to the blank line after it): it is not kept, not tested, not printed. Their prints are the same as in run 13 but for the name of C8.
- C8 of `kit15.py` now says more: the four sentences of the facts file that the kit quotes (`AGENTS.md` 228, 05 line 222, 08 line 74) are found in the section with the paragraph dropped, so none of them is of the paragraph.

## Notes, no fault

- 05 line 224 points to `kit/shared/PERPLEXITY-FACTS.md`, Vercel plan, for the limits of Vercel: what it gives is STATED there and UNKNOWN on his account until a deploy shows it. It names no figure and stays true as worded after the cut. Whether it leaned on the paragraph I cannot tell without reading it.
- To lay with the kit: `research/round7/lead/mail/p196/PARTNER-FACTS-PARAGRAPH.note.txt` is not in the repo at 1bae1818; 08 line 59 cites it. The lay items of CHECK-3 and CHECK-4 stand.

## Tests changed with the ruling

`kit15.py` and `quotes2.py`: the paragraph is dropped as the file is read, as said above; no pattern changed. `kit28.py` is new.

## What I could not test

- The figures of the paragraph against the 16 files: KIT-28 keeps that test for the lead.
- That the note says what the kit says of Partner's ruling. I did not open it; I counted lines alone: 28 lines, 1 with 4:02 PM, 6 with Partner, 1 with history.
- The cut itself in `kit/shared/`: it is made in the lay.
- Whether the repo on GitHub holds other branches or commits with the paragraph: I read the local repo at 1bae1818 and its first-parent line alone.
