# CHECK-5 of the kit, after KIT-28 and KIT-30 (run 15)

Read Dec 2, 2026, 4:21 PM MT, on the 16 files of the five writers' `out/` folders after kit_rules_writer and kit_order_writer reported on KIT-30 at 4:18 PM MT (laid together in `kit_checker/merged/`; the two writers' files in `kit_checker/snap/rules-18/` and `kit_checker/snap/order-11/`). Rulings: `lead/mail/p196/KIT-28.sent.txt`, KIT-29b, KIT-30 (its last paragraph) and KIT-31. Compared against my snapshot of run 13 (`kit_checker/snap/pre28/`, the files of CHECK-4). The prints are `runs/merged-15-*`.

Run 14 read the state after KIT-28 alone and was stopped by KIT-29b before any report; its prints (`runs/merged-14-*`) and its draft (`notes/CHECK-5.draft-after-KIT-28.md`) are kept as the record and are not the result.

Rule 1 of KIT-28 kept, for the paragraph and for the sentence: I did not open or print either. No sheet, print, script or mail of mine holds a word of the paragraph past its first four words or of the sentence past its first three words and the colon, and none holds a figure of either. See The two pieces and my scripts, below.

## Faults

0. A 0, B 0, C 0, D 0. `kit30.py` counts 0 on these files (38 facts) and 15 on the files of CHECK-4 (`runs/merged-13-kit30-before.txt`).

## The files read

The four changed files are equal to the four sha256 of KIT-31 and of the writers' mails (`runs/merged-15-sha256-mailed.txt`). The other 12 have the sha256 of CHECK-4 (`runs/merged-13-sha256.txt`).

```
a47edeb263e6e091beac067eb685d8d201311ae692a7ce26e3fd2d1d3f430606  AGENTS.md
75f08eeb16dda9bb16c73575720c1a17d1756079d953a0b9c76d18c6a70cb900  kit/00-README.md
89866a0603f20c4e9748267ce8db39b01a8f6aa691916d4e2ed375c2246928f3  kit/01-BRIEF.md
2248abb190886be16cf560e6da3a61879124c7d7a703cee352b71b98c3b64b76  kit/02-SUBJECT.md
4a9185a4bfc85ebee1f5a5edb2f84826835faf0a7f9b958a14e5678c24b415ca  kit/03-METHOD.md
10488288c63316a5db3b03434e7b2c38131e0619b635c1578cd51b0301fff748  kit/04-LOOK.md
bff68fd13fdbb6f6b2df1e0f8cf3f3d5b6c5e1383875ecc02ffe7f450c4bdaca  kit/05-ARCHITECTURE.md
9065d0c6b2899e34302da34c86e820ed15db5a6b67a65f4194e8fc395a6fcffd  kit/06-ASSETS.md
f2f40f4dd37d5a5840dbeff85a64572570604f483eab2ccc52236c31c57959f2  kit/07-QUALITY-BAR.md
332e9ddffcbe3bbe88890e8bc5d2bb8cb60c79870d759dba80e89150adae5f49  kit/08-BUILD-ORDER.md
8552b4d4f34183255779e20cd359ac2f31b202ce596d9f5999cd788dc28d18cc  kit/09-QA-GAUNTLET.md
364103375eeaec804525b06fad25e45b3d90c9db301eb0745aad5b6553db0090  kit/10-KICKOFF.md
883e74efd2550d75d6b7d2c134daa613c891f10b59d578a389f37722cef82b5f  kit/PROGRESS.md
77a4623d8843adf1063bd7eaf3732102cd65f8d6430e8acb326aa35cb5b15c87  kit/CLOCK.json
f5749da9189915c11f881a42069ba7320ad3da8aaf1ad29cd18a1e62a75c4830  kit/addenda/README.md
a7bc28f8be1f5e16808d66503d0030575880a4e2ece4a2c505f9dcd5cec44e1e  config/showcase.json
```

## The five places, as KIT-30 words them

- R1, `AGENTS.md` 5: the sentence of the ruling stands after the words does not hold the start., exactly; line 5 differs from CHECK-4 by that one insertion; no other line of `AGENTS.md` differs, and it has as many lines as before.
- R2, `kit/PROGRESS.md` 12: exactly the line of the ruling; no other line differs.
- R3, config `kit.sharedRulesNote`: exactly the value of the ruling; the key stands right after `sharedRulesCommit` (still 7921650). The config parses and holds 1503 leaves: one key added, none removed, none changed. With that key taken out it equals the config of CHECK-4, keys in the same order. One line added (2171) and no other differs. The 172 keys of the approved set are as before.
- O1, `kit/08-BUILD-ORDER.md` 59: the old line of CHECK-4, its three sentences, and after them exactly the text of the ruling, with the code marks as written.
- O2, `kit/08-BUILD-ORDER.md` 81: the old line with the words replaced as ruled (the account lines left out), nothing else. Lines 59 and 81 differ and no other; as many lines as before.

## The rest of the ruling

- The other 12 files are byte for byte the files of CHECK-4. `kit/CLOCK.json` parses. `KIT_COMMIT` once in the config and once in `kit/PROGRESS.md`; `PLAN_COMMIT` once, in the config.
- The note exists on this machine: `lead/mail/p196/PARTNER-FACTS-PARAGRAPH.note.txt`, 2468 bytes. It is cited once in the 16 files, in 08 line 59.
- The first four words of the paragraph stand twice in the 16 files, and the first three words and the colon of the sentence stand twice, all four in 08 line 59, where KIT-30 puts them. Neither stood anywhere in the files of CHECK-4.
- No wording of KIT-28 that KIT-30 replaced is left in the 16 files (8 phrases searched, 0 found).
- No passage in double quotation marks is new or gone in the three changed md files. No added sentence calls a ruling a word or a limit of Brandon's: 08 line 59 says Partner's rulings, not words of Brandon's; `kit/PROGRESS.md` 12 and the config say Partner's word.
- The pointers of the added sentences resolve: step 2 of Phase 0 is line 59 of 08; `AGENTS.md` has the heading Git, and its line 157 says Never force push or rewrite pushed history.
- Each of the two writers' `NOTES.md` names KIT-30.

## The scripts again

`kit24.py` 0 faults; `kit25.py` 0; `kit15.py` 23 tests, 0 faults; `kit19.py` 0; `quotes2.py` FAULTS 0; `heads.py` 124 found (121 in run 13); `cross.py` the same 4 flags as in run 13, none a fault; `rules.py` the same print as run 13; `newnum.py`: the new numbers are the times 4:02 and 4:15, the 0 that the grep prints and the 08 of a file name, no limit; `kc.py`: the print differs from run 13 in the changed lines and their pointers alone, and in the example path beside bare names. `kit26.py` was the test of one ruling against the files before it and is not run again; the line compare above shows that its three lines of `AGENTS.md` and its line of the config did not change.

`tmplnew.py`: 1 line of the template newly changed, the gate of Phase 0 in 08 (template line 41, whose fixed words now carry the account lines left out). It is the mend O2 of the ruling. No fault counted; a changed fixed line of the template is the lead's to know.

Read by hand: the sentences on the copy of the shared rules (`runs/merged-15-sharedcopy.txt`, 27 sentences). No file says that `kit/shared/` is the whole of studio-workflow at 7921650, and no file tells the Builder to compare the copy with studio-workflow. `AGENTS.md` 5 and 139, the config, `kit/PROGRESS.md` 12 and 08 lines 59 and 81 agree: one paragraph and one sentence, both left out now and at the fresh copy.

## MEASURED in the repo, with counts alone

`runs/merged-15-repo-counts.txt` (git grep -c, grep -c and line numbers; no line of the file printed):
- `kit/shared/PERPLEXITY-FACTS.md` holds the first words of each piece in the tree of one commit, 1bae1818 (1 line each); in the trees of 291981f5, f4b345cf and 540d55cd the file stands without them. So Both stood in one earlier commit of this repo holds, if the mend commit follows 1bae1818.
- At 1bae1818 no other file of the tree holds the four words of the paragraph (run 14, `runs/merged-14-repo-counts.txt`). I did not make that search of the whole tree for the sentence.
- The file at 1bae1818 is byte for byte `PERPLEXITY-FACTS.md` of studio-workflow at 7921650, the file a fresh copy fetches.
- One heading begins with `## Vercel plan` and none is that line alone, as 08 line 59 now says (the heading that begins). Both pieces stand under it: the heading is line 38, the next heading of its level line 76, the sentence in line 40 and the paragraph at line 74.
- The paragraph begins a line. The sentence follows a space and begins no line, so with the space before it is right. The three words and the colon stand once in the file.

## The two pieces and my scripts

- No file of my folder held the first words of either piece before run 14 (grep -rl, names alone: none). Now they stand in prints of runs 14 and 15, each time inside the sentences of the rulings for 08 line 59 or in a count, and in `kit28.py` and `kit30.py`, which hold them to count them.
- Two of my scripts read files of studio-workflow that hold the pieces: `kit15.py` (`PERPLEXITY-FACTS.md`, for test C8) and `quotes2.py` (every md and json file, for the passages the template quotes). Both now drop the two pieces as they read: they are not kept, not tested, not printed. Their prints are the same as in run 13 but for the name of C8.
- C8 of `kit15.py` now says more: the four sentences of the facts file that the kit quotes (`AGENTS.md` 228, 05 line 222, 08 line 74) are found in the section with both pieces dropped, so none of them is of either piece.

## Notes, no fault

- 05 line 224 points to `kit/shared/PERPLEXITY-FACTS.md`, Vercel plan, for the limits of Vercel: what it gives is STATED there and UNKNOWN on his account until a deploy shows it. It names no figure and stays true as worded after the cut. Whether it leaned on either piece I cannot tell without reading them.
- To lay with the kit: `research/round7/lead/mail/p196/PARTNER-FACTS-PARAGRAPH.note.txt` is not in the repo at 1bae1818; 08 line 59 cites it. The lay items of CHECK-3 and CHECK-4 stand.

## Tests changed with the rulings

`kit15.py` and `quotes2.py`: the two pieces are dropped as the file is read, as said above; no pattern changed. `kit28.py` (the wording of KIT-28, run 14) and `kit30.py` (the wording of KIT-30, run 15) are new.

## What I could not test

- The figures of the two pieces against the 16 files: KIT-28 keeps that test for the lead.
- That the note says what the kit says of Partner's rulings. I did not open it; I counted lines alone: 41 lines, 2 with 4:02 PM, 3 with 4:15 PM, 7 with Partner, 1 with history.
- Where the full stop of the sentence falls, and so whether to its full stop takes the whole of it: I did not read the sentence.
- The cut itself in `kit/shared/`: it is made in the lay.
- Whether the repo on GitHub holds other branches or commits with the pieces: I read the local repo at 1bae1818 and its first-parent line alone.
