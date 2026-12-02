# CHECK-4 of the kit, after KIT-26 (run 13)

Read Dec 2, 2026, 4:03 PM MT, on the 16 files of the five writers' `out/` folders after kit_rules_writer reported on KIT-26 at 4:01 PM MT (laid together in `kit_checker/merged/`; the rules writer's files in `kit_checker/snap/rules-16/`). Rulings: `lead/mail/p196/KIT-26.sent.txt`, its last paragraph, and KIT-27. Compared against my snapshot of run 12 (`kit_checker/snap/pre26/`, the files of CHECK-3). The prints are `runs/merged-13-*`.

## Faults

0. A 0, B 0, C 0, D 0. `kit26.py` counts 0 on these files (29 facts) and 16 on the files of CHECK-3 (`runs/merged-12-kit26-before.txt`), so its tests do tell the mended files from the unmended.

## The files read

`AGENTS.md` and `config/showcase.json` are equal to the two sha256 of KIT-27 and of the writer's mail (`runs/merged-13-sha256-mailed.txt`). The other 14 files have the sha256 of CHECK-3 (`runs/merged-12-sha256.txt`).

```
53ad8d3f1beea241aea11c383abe9503e71c5f697b0420899484405bcb3bd905  AGENTS.md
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
5fb5c921c446be59e1f512be7b4aa01b7ca04531dc06c3391909013295d033bf  config/showcase.json
```

## The tests of KIT-26

- Mend A, `AGENTS.md` 219: the first sentence of the bullet is exactly the sentence of the ruling; the rest of the bullet is as before; the old first sentence stands in no line.
- Mend B, `AGENTS.md` 125: the two old sentences are replaced by the three of the ruling, exactly; the rest of the bullet is as before; the sentence on `hosting.workingReviewPage` follows them. The reading from Phase 0 on is labelled the reading of Project Planner.
- Mend B, config `hosting.note` (line 2073): its last sentence is exactly the sentence of the ruling; the rest of the note is as before. `hosting.note` is the one leaf of the config that changed (1502 leaves, none added, none removed).
- Mend D, `AGENTS.md` 220: the bullet differs by one insertion alone, a space and the cite in code marks and in brackets, after the words which Partner let stand on Dec 2, 2026, 3:40 PM MT. `PARTNER-KM-1.answer.txt` is named once in the 16 files. The file exists on this machine at `lead/mail/p196/PARTNER-KM-1.answer.txt` (865 bytes).
- The sentence The working copy of the game is taken down when the Vercel address exists stands in `AGENTS.md` and in `hosting.workingCopy`, which is as before (7 keys).
- Nothing else differs. `AGENTS.md` has as many lines as before and lines 125, 219 and 220 differ, no other; the config has as many lines as before and line 2073 differs, no other (line by line against run 12; each changed line read whole in `runs/merged-13-changed.txt`: 4 changed, 0 added, 0 removed). The other 14 files are byte for byte the files of CHECK-3.
- Both json files parse. `KIT_COMMIT` once in the config and once in `kit/PROGRESS.md`; `PLAN_COMMIT` once, in the config. The config has its 172 keys. No passage in double quotation marks is new or gone in `AGENTS.md`.
- The writer's `NOTES.md` names KIT-26.

## The scripts again

`kit24.py` 0 faults; `kit25.py` 0 faults; `kit15.py` 23 tests, 0 faults (one test changed, below); `kit19.py` 0 faults; `quotes2.py` FAULTS 0; `heads.py` 121 found; `cross.py` the same 4 flags as before, none a fault; `rules.py` the same print as run 12; `newnum.py`: no new number; `tmplnew.py`: 0 lines of the template newly changed; `kc.py`: the print differs from run 12 in `AGENTS.md` alone (lines 125 and 219, and one pointer more, the new cite, 292 where 291 stood), and in the example path that it prints beside 6 bare names of other files, the counts being the same.

Read by hand: the 34 sentences of the kit that speak of a review page (`runs/merged-13-reviewpage.txt`). No file says any more that the working review page is on the private working copy, and none disagrees with the three sentences of mend B. `kit/PROGRESS.md` 15 (Review page: none, an address only when the page is on his Vercel) agrees.

## Notes, no fault

- The sentence of the ruling for `hosting.note` carries no label of whose the reading from Phase 0 on is; it is the wording of KIT-26, and `AGENTS.md` 125 carries the label. Nothing in the note calls it a word or a limit of Brandon's.
- To lay with the kit: `research/round7/lead/mail/p196/PARTNER-KM-1.answer.txt`, now cited by `AGENTS.md` 220, and `PARTNER-KIT-CHECK-2.answer.txt` beside it, are not in the repo at 1bae1818 (CHECK-3). KIT-26 says the first goes in with the lay.

## Test changed with the ruling

`kit15.py`, C2: the sentence No other host stands in for it may now carry (Partner's reading, in the next sentence) after a visitor is given, as mend A words it. Before the change the test counted 1 fault on `AGENTS.md` 219; I read the line and it is the ruled sentence. `kit26.py` is new.

## What I could not test

- That Partner has been told of the reading from Phase 0 on (KIT-26 says the lead tells it).
- Whether the build chat can publish a page privately, and what private costs on Vercel.
- The commit of the lay: it is not made yet.
