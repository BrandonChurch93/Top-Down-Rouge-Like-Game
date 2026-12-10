# Landing builder: notes of trial t62

Stamps are Mountain Time, read from the clock (TZ=America/Boise date). MEASURED is what I ran and read; STATED is what a helper said; UNKNOWN is the rest.
These notes stand on the line agent/landing-builder, not in the trial.

## The clone (Dec 9, 2026, 1:51 to 2:10 PM)

- MEASURED: the machine had 18,028 MB free; the files of the head alone are about 15,500 MB (assets-src 5,990, references 6,690, research 2,353), so a whole plain clone does not fit.
- The clone is blob-less (`--filter=blob:none`, main alone) with a sparse working tree. `.git/info/sparse-checkout`:

```
/*
!/references/drafts/
!/research/
/research/round7/compose/
/research/round6/tools/
/research/round8/
/research/motion-test/tools/
```

- 31,117 files stand in the tree; 45,357 are left out. The store does not hold the blobs of the pictures of assets-src, references and research a second time.
- The lead approved this form at 2:13 PM (lb4) under three guards: before each round, proof that no piece touches a left-out path; a step that fails for want of a left-out folder or blob is no red (add it, run again, say so); every commit bears Brandons identity and the one trailer, and nothing goes to main.

## What git may not do here (MEASURED)

- `git merge`, `git commit`, `git checkout <commit>` and `git read-tree -m -u` fetch every blob of the index (the first merge fetched 5.5 GB before it was stopped). They are not used.
- Every index call of mine runs with `GIT_NO_LAZY_FETCH=1`.
- The cut: `git merge-tree --write-tree --name-only` and `git commit-tree`, one merge commit a piece (/tmp/lb/cut.sh, the rules of the leads cut_t61.sh).
- The trials own commits: `git add`, `git write-tree --missing-ok`, `git commit-tree -p HEAD`, `git update-ref --no-deref HEAD`.
- To move the tree: the new blob ids of `git diff-tree -r` are fetched in one batch (`fetch --stdin`, negotiation noop), then `git reset --hard`.
- A git that writes the index is never killed: the index was zeroed once (2:08 PM) and made anew by read-tree, sparse-checkout reapply and update-index --refresh.

## Round A

- Main under it: 988badfcc1f3260a6bc346f61221a67cef699955.
- The list, in order (lb2: keeper rev 218 first; lb3: the sheets table last; lb6: the effects cure in the place of 14e0bc4c):
  keeper 47c32272, contract c24d3336, enemies f453871b, rider-tests 038879fc, screens-2 50f94aa0, bodies 8ab446f2, screens-app 7ef312ee, scene 27fdbee6, marks fa790052, effects a2ed7cef (over 14e0bc4c), capture 7df2b19f, screens-3 f9682af4, lead 349d9fd1, sheets f97e2eb0.
- First cut, 2:10 PM: e04904587c395d5580b3391840610308bc1fba80, 14 in, 0 left out, 0 clashes, 541 paths over main, 0 in a left-out folder.
- Early check on e0490458, 2:12 to 2:29 PM: the stored rides (tests/bots/replays.test.ts, tests/capture/players-ride.test.ts) exit 0, 2 files, 47 tests passed, 21 rides whole; data --check exit 0, 99 files, data set 0147251e.
- First run of the steps, 2:27 to 2:37 PM: green to join-pack; marks exit 1, three faults on rows of ASSETS.md of the effects painters piece (l.1137, l.1140, l.1141: the file says gpt-image-2.6-flare, its row names no model). Not a fault of the join: the same three lines stand in 14e0bc4c alone. Mailed to the effects painter at 2:41 PM, copy to the lead.
- Rehearsal on the first cut from marks on, 2:39 to 2:50 PM, no push: all steps to hostcheck exit 0 but marks; stopped by me at seams to free the tree.
- The cure: a2ed7cef1d21a6fad60badf4c6ad3f80007696d0, one commit over 14e0bc4c, ASSETS.md alone (MEASURED by diff-tree), named at 2:48 PM, taken by the lead at 2:55 PM (lb6).
- Second cut, 2:50 PM: a4a9e520227f23f12807acf27ec25fdca901b2da, tree 54ef63ca8bd7439049d5029e58556e115b2538f3; differs from the first cut by ASSETS.md alone. The early check of the rides was not run again on it.
- The steps on the second cut, 2:51 to 3:07 PM, each exit 0: names, ci (passed over), tsc-early, data-early, join-pack (commit ba7c75a5, 4 paths), marks (PASS, 1173 pictures read, 0 faults), owed, sound-owed, picture-ledger, parts (weapon_effect:storm_falcons stand-in -> built; commit e58d51eb), pack-tests (32 files, 468 passed, 14 skipped), pre-push (PASS).
- THE PUSH, 3:07 PM: e58d51eb224af6fcaf27ecdd9ebcea4dbdc66720, tree 555955c399c47ddad0c802df13e1ce76aa5fb5d1, on refs/heads/trial/t62a, read back equal by an exact ls-remote. 543 paths over main; 16 commits of mine on the first-parent line, each Brandons, each with the trailer once.
- Floor readers 1 to 4 ordered at 3:08 PM on that exact head, a quarter each.

- After the push, 3:07 to 3:55 PM, each exit 0 but seams: data-check (99 files, data set 0147251e); pipeline tests 288 passed; build; packs (56 tests in 9 files); hostcheck PASS; seams exit 1; programs PASS (814 s); run (seed 20261202, 12280 steps, hash 5f49d5daf3aa2bc7, replay equal); build; mathcheck (the same bits in Node v20.20.2 and Chromium 159.0.8154.6); trailers (356 commits and 42 merges, none without the trailer); big-files.
- THE ONE RED: seams, 7 commands, 6 passed: tests/doorways/picture-memory-check.mjs exit 1, four FAIL lines, each window 2,050,432 bytes over its played row of pipeline/PICTURE-MEMORY.page.json. The cause, MEASURED: the common pack made anew on the joined tree is two sheets (2048 by 2036, 16,678,912 bytes, and a new 240 by 1796, 1,724,160 bytes) against one sheet of 2040 by 2004 (16,352,640 bytes) in the table the rows were played over; the difference is the gap to the byte. Mailed to the sandbox prober and the sheets builder at 3:44 PM, copy to the lead. The prober gives one child of e58d51eb that moves that one file (STATED, forecast about 5:15 PM).
- The four quarters on e58d51eb, all exit 0 (STATED by the readers, 3:45 to 3:52 PM): 2,356 files passed, 0 failed, 6 skipped (2,362); 36,713 tests passed, 0 failed, 142 skipped, 16 todo, 29 expected fail (36,900).
- Ruled by the lead at 3:52 PM (lb12): round A lands on the prober's one sha (read by git, the tests that read the file run green); B1 is not held; from B1 on the played rows are written at the join by the landing builder as a step of the trial.

## Round B, cut in two (the lead's lb9 of 3:17 PM)

- The clash rules added for round B (/tmp/lb/cutB.sh): parts/PARTS.json by the keeper's corrected word of 3:10 PM (the part lines of both sides by a three-way join, the trial's side where the counts meet, the counts made anew by npm run parts in the parts step, then every --state line a red test of tests/tools/parts prints); tests/tools/skips.list.ts by the lead's lb11 (the rows of both sides, then node tools/skips.mjs --check).
- The steps of round B (/tmp/lb/t62b.sh) are those of round A with one more, `played`, after the parts step and before pre-push: the build, node tests/doorways/picture-memory-check.mjs --write alone on the machine, one child commit of pipeline/PICTURE-MEMORY.page.json alone, the ledger made again, the two tests that read the file.
- B1, cut 3:56 PM over e58d51eb: keeper 874784f8, marks 78f019ec, effects ad547930, contract 074740b1, riders 80837e56, look sample 223f650c, screens-3 656ebafb, keeper's rule rev 2 5669a0be, scene a8d40a12, screens-2 016e15ad, KIT 120 dc998b19. 11 merges, 0 left out; cut head fa636e5eda437d7ce2caa59e1b380d9a3eff98ea, tree 50f6cd675ab94b3a55b8245dbc1ac09549453272; 113 paths over round A, 0 in a left-out folder, 0 under src/sim, MANIFEST or a stored ride. Steps begun 3:56:34 PM.
- B2 is not cut. A dry cut of the list as it stood at 3:57 PM (17 heads) over the B1 cut gave 17 merges, 0 left out, three joins of tests/tools/skips.list.ts, 261 paths, MANIFEST among them.

## Round A, its close (5:21 PM MT Dec 9)

- The prober's rows: 29b3b8793c9e28484b87b7f01823c2af09a63e22 (one child of e58d51eb, pipeline/PICTURE-MEMORY.page.json alone, tree 527202ce). On it as he left it the two tests that read the rows were red (2 of 26: the ledger file not current), because pipeline/PICTURE-MEMORY.tsv quotes the played rows. So one child of mine: 48bb7feaeb6631805a58ebd78d6dbd867e67ced9, tree 2a333de08e95e4bde2e669a44b87abffee276c9c, the ledger made anew (7 lines of played and forecast; no sum, no peak).
- How it was measured without losing B1's running seams: a second, narrow worktree (/tmp/lb/wtA: no assets-src, references, research; 449 MB) for the ledger and the eight files of tests/doorways; 15 files stopped there for want of assets-src (not reds), so at the end of B1's seams the main clone was laid on 48bb7fea for six minutes (/tmp/lb/a2.sh): pre-push PASS, 38 files 518 passed and 14 skipped, ledger PASS, skips PASS, trailers (358 commits, 42 merges), big-files; then pushed to trial/t62a as a fast-forward at 5:18:55 PM and the clone laid back on B1.
- The ONE result mail of round A went at 5:21 PM (lb-9).

## B1, to its push

- Steps of B1 to pack-tests at exit 0 (3:56 to 4:11 PM). Played (lb12 (3)): --write at its first try (111 PASS), one child e0fe341d of pipeline/PICTURE-MEMORY.page.json alone, the ledger again in a35e113d: peak 291.0 MB of 300 MB; ipad 120.5 MB beside its land, 248.5 MB of the tripwire.
- pre-push REFUSED at 4:39 PM: tests/tools/skips.test.ts, 2 tests: KIT 120 brought an it.skipIf (tests/world/kit/ui_kit.bare.test.ts l.92) with no row in tests/tools/skips.list.ts. Mailed the kit builder 4:40 PM; the tools builder cut the cure 38a34a7642b03603fd8ac44359494f894140a1dc (a child of dc998b19, that row alone). Merged over the joined head by plumbing (b16aaa56), pre-push PASS (35 files, 700 tests), pushed 4:52:38 PM: trial/t62b at b16aaa564729ca428d9057a87d14e0aa4ee17243, tree 926cad49a308115a15b1260c62593c709d6cbed6. The four readers ordered 4:53 PM.
- While the cure was awaited the steps after the push that do not read that list rode on a35e113d (the lead's yes, lb15): data-check, pipeline tests 288, build, packs 56, hostcheck, seams 7 of 7 (1,903.2 s; picture-memory-check exit 0 over the rows written at the join). The pushed head differs from a35e113d by tests/tools/skips.list.ts alone.
- A lesson: a dry cut should also run node tools/skips.mjs --check on its tree; it is seconds and would have named the missing row at 3:56 PM.

## Round A landed, B1 closed (5:47 PM MT Dec 9)

- Round A landed by the lead at 5:42 PM: main 29327d4d17f780b551a3475fda78c420125915fb (main 988badfc and the picks child 171808e5 over 48bb7fea; tree 9ecae978, the tree of 48bb7fea with work/PICKS.md anew).
- B1's steps after the push: programs PASS (786 s), run (hash 5f49d5daf3aa2bc7, replay equal), build, mathcheck: exit 0 (5:19 to 5:34 PM). The four quarters on b16aaa56, green (STATED): 2,367 files passed, 0 failed, 6 skipped (2,373); 36,777 tests passed, 0 failed, 142 skipped, 16 todo, 29 expected fail (36,964). The one case reader 3's sparse clone skips (tests/ui/binders/land_view-panel.test.ts) rode on my whole tree, 8 of 8, on 48bb7fea and on b16aaa56, once uharfbuzz 0.57.0 was added to this machine's python.
- B1 over the new main: 8f703d524906c7d3aac9eab5b1734d1856b28cd8, tree 686a846225c0074b3154d7ca228a671895a52fac, parents b16aaa56 and 29327d4d; made by plumbing: the two picture memory paths clash and keep B1's side, work/PICKS.md is main's, nothing else moves against b16aaa56 (tree 926cad49). pre-push PASS on it; pushed to trial/t62b at 5:44 PM as a fast-forward. The ONE result of B1 went in two mails (lb-12, lb-13, 5:46 and 5:47 PM), each under 4,000 letters, because the lead's copy of a mail is cut there.
- B2: not cut; the lead's whole list comes, not before 7:15 PM. The list as I hold it: /tmp/lb/roundB2.txt (kept beside these notes in the words of the lead's mails, /tmp/lb/roundB_lead_lb6.txt).

## B1 landed; the rehearsals for B2 (6:16 PM MT Dec 9)

- B1 landed by the lead at about 6:11 PM: main c0a13e39f2aabd74fc3f4a2c3aac4ce7e821b6f0 ("Land round B1 of T62 on main: merge 8f703d52"; parents 29327d4d and his picks child 78844bc7; it differs from 8f703d52 by work/PICKS.md alone). Before he pushed he asked me to read every figure of his note against my logs: all right (lb-15).
- While the whole list of B2 is awaited (no cut before 7:15 PM) I make DRY joins in the clone (no ref, nothing pushed) and ride the steps before the played rows on them (t62b.sh with EARLY=1 STOPAT=played; /tmp/lb/dry_more.sh for numbers-cut, pre-push, data-check, pipeline tests, build, packs, hostcheck, stored rides). Each red of an owner goes to the owner at once, copy to the lead. What they found, each cured or asked before the cut:
  - the scaffold builder's 8644a272 red alone on skips --check (his O264 took a todo out and left its row): the tools builder's cure 8d0ac5e0 (a child of 8644a272) stands in its place (the lead's lb21 (a)).
  - the keeper's tests/tools/parts-lands.test.ts red, 2 of 9, once the scene's nine lines by land (1303b6ab) are in the register: his cure 9339791b over 9ba66036 (6:15 PM).
  - the sheets builder's ONE head 72292c43 does not join: the three made files of public/assets/common clash with the pack round A's join made (ba7c75a5, on main). Asked of him: ONE head with today's main under it (forecast 7:40 PM); the lead may rule the made files take his side and are made anew by join-pack.
  - known and not mine: tests/scenes/level/numbers-cut.test.ts l.133 ("chest choice: expected 0 to be greater than 0"), the scene's; the data set moves (8e601355 against 0147251e), so all 21 stored rides are refused and pre-push refuses until the capture builder stores them anew on the joined tree.
- A way to try tools/skips.mjs on a dry head without laying it: a second index (GIT_INDEX_FILE, read-tree, checkout-index --stdin --prefix=) with tests/ and the tool alone. git archive failed there for a blob the clone does not hold.
- A slip: two mails of 6:08 to 6:10 PM bore stamps not read from the clock; said to the lead in lb-16. Every stamp is read from the clock.

## The dry join of the lead's lb22 and lb23 (6:55 PM MT Dec 9)

- Ruling E-1 (lb22): at the cut the three made files of public/assets/common take the side of the sheets builder (72292c43) and are made anew by join-pack. Written into /tmp/lb/cutB.sh as a case that holds for the line named `packs` alone.
- Dry join de7f278d over main c0a13e39: 33 lines, 31 merges; the look sample already under a head; Land 8 78b58417 left out (it holds the enemies line 2e38a8a5, which clashes with Land 2's 14a5d519 in tests/lands/la2/level-5-ride.test.ts and level-7-ride.test.ts; the ONE head that holds both is the elites builder's to make). The scene's 6731210e joins clean beside the knight 6a8f69df.
- The steps before the played rows on it: the peak 297.1 MB of 300 MB (291.0 without the sheets head), ledger PASS; assets-rows found one row twice after the merges (the rider's t11_title) and wrote ASSETS.md without the later copy, so join-pack's commit moves ASSETS.md and the tsv. Two reds, both mailed to the sheets builder: marks exit 1, 2 faults, red on his head alone (laid whole to measure it); tests/world/sheets/status-pip.test.ts, a seam of his part.json (a line number of src/world/marks/status.ts) with the marks painter's 3a7372d1.
- A lesson of the clone: git reset --hard to another head fails half way when the store lacks a blob of the TARGET that the diff of the two heads does not name as new (23 blobs of main were not held after a detour to the sheets head). Before every reset: diff-tree of the two heads, cat-file --batch-check, fetch what is missing, then reset; if it fails, do the same against the head that the index now holds.

## Round B2 of T62: the cut (7:38 to 8:11 PM MT Dec 9)

- The lead's whole list came at 7:35 PM (lb25, 25 lines) and four heads more at 7:50 PM (lb26). The list as cut: /tmp/lb/roundB2c.final.txt and roundB2c.second.txt.
- Two places where the order is not the list's, both measured on a cut in the list's order first and both confirmed by the lead: FX30 c5a188aa after the sheets line (at its own place the three made files of the shared pack clash); Land 2 bcedab0e and the enemies record before Land 3 (in the list's order the rule of both rows in tests/tools/skips.list.ts brings back 5 rows their owners lifted, and skips --check is red).
- First cut 858503457f80cff1d93aebe5f71be611787dffc6 (27 merges), second cut over it 6f7a27ad8e1b881a96b6774150963844b6238216 (rider field, giants, KIT 120b and c, screens 3), tree 59e8055e; 756 paths over main c0a13e39; nothing left out.
- The steps names to pack-tests on it, 7:52 to 8:10 PM: all exit 0. Peak 297.1 MB of 300 MB. Two made commits: b957b48e (pipeline/PICTURE-MEMORY.tsv), 290c4dcc (parts/PARTS.json).
- A finding of the dry join that changed the order of the round: picture-memory-check --write ends at exit 1 when the judged stored ride of the iPad is refused for a moved data set, so the played rows cannot be written before the capture builder has recorded the rides anew. The lead's ruling (lb25): the head after the pack-tests goes to a side line trial/t62c-join, the capture builder lays ONE commit over it (stored rides alone), then the stored rides check, the played rows, pre-push without --data-moves, the push to trial/t62c, the readers.
- trial/t62c-join = 290c4dcc47a5039873f804f92f36dc2b959e088b, pushed 8:11 PM. The four readers were ordered to a first read on it (not the read of the round).
- The second half of the steps is /tmp/lb/t62c_2.sh (t62b.sh with START=played and CUT_SHA).

## Round B2 of T62: the first read and the three children (8:12 to 9:07 PM MT Dec 9)

- The first read of the four readers on 290c4dcc (STATED by them, summed by me): files 2,528 passed, 8 failed, 6 skipped of 2,542; tests 40,399 passed, 48 failed, 208 skipped, 16 todo, 46 expected fail of 40,717. Exits 1, 0, 1, 1.
- The 8 red files, all placed: five of stored rides of the older data set (players-ride 30 of 33, words-made 6 of 6, hand-pictures-played 2 of 14, ride-list 6 of 30, results-line-row 1 of 2: that one queues the inputs of replays/la1-1-all-seed-0.json into the app's core itself, so nothing refuses the ride and it does not reach its Clear; MEASURED by me 8:48 PM); courtier-ride 1 of 4 (the lead's lb25: expected until la7-5 is recorded anew); table-data 1 of 2 (bots/out/LA1.1.md of the older data set); tests/lands/la3/level-2-ride.test.ts 1 of 14.
- The Land 3 red is a red of the join (MEASURED by me 8:52 to 8:54 PM, exit 1, the same four pools of the giant marsh leech on ticks 18311, 18639, 18867, 19443): the test came with Land 3 r4, made while the giant laid no pool; the pool with the enemies builder's a3012041. The Land 3 team (/root/boss_roles_builder) says the cure is his test's clause and the pool is the plan's; the lead ordered his cure as ONE commit over 290c4dcc, the test side alone. B2 does not wait for it.
- The riders' table: the lead ordered reader 1 to make it anew on 290c4dcc (began 8:59:21 PM), ONE commit of bots/out/LA1.1.md alone on a line of his own; B2 waits for it.
- The second half is now /tmp/lb/t62c_go2.sh: it proves each child (one parent 290c4dcc, Brandon's identity, the trailer once, its paths), joins table and Land 3 cure to the capture commit by standing-message merges, lays the head, rides the stored rides check, the five files judged again, then t62c_2.sh from the played rows.
- Heads that came after the cut, for the round after (not in B2): boss J 104 9a6d0eed; enemies 807f9be3 and its record 28978bd8; contract 8e47081d; the pack of the bake 01c7860a (sheets builder); Land 3 r5 ef06cb8a; KIT 121.

## Round B2 of T62: the second half, the read of the round, the head that stands (9:12 PM Dec 9 to 12:34 AM MT Dec 10)

- The children over 290c4dcc: the capture's two commits 0543728e (tools/judged.mjs and its test) and 74e6bfda (24 judged rides, 7 replays, config/showcase.json, one dev ride of the bodies' folder); the riders' table bc67175a (reader 1, bots/out/LA1.1.md alone) merged as bbe3ec2e; Land 3's cure f7795ac8 (tests/lands/la3/level.ts alone) merged as 86844799.
- The second half (/tmp/lb/t62c_go2.sh, log /tmp/lb/t62c.go.log), every step exit 0: stored rides check 49 of 49 (1,118.35 s); judged again (judged-set 85, table-data 2, courtier-ride 4, numbers-cut 2, results-line-row 2); played rows --write first try exit 0, 111 PASS lines, ONE child 66d4df1a (pipeline/PICTURE-MEMORY.page.json alone); the ledger anew 739d5cdb (pipeline/PICTURE-MEMORY.tsv alone), peak line "297.1 MB of 300 MB", played ipad 125.0 MB, 253.9 MB of the tripwire 290; played tests 26 of 26; pre-push PASS (guards 47 of 47, 23 stored rides EQUAL on data set 1a4744002388); push of 739d5cdb to trial/t62c 11:17 PM; data-check, pipeline tests 306, build, packs, hostcheck 4,087 paths; seams 7 of 7 commands, 1,853.9 s; programs PASS (39,265 steps, 855 s); run, build, mathcheck; all done 12:05:55 AM, no reds of the trial.
- The megabyte of the ledger is the decimal one (BYTES_A_MB = 1e6 in src/app/doorways/picture-memory.mjs), so the peak is under the lead's bound of 298,966,080 B.
- The read of the round on 739d5cdb (STATED by the four, summed by me): files 2,534 passed, 2 failed, 6 skipped of 2,542; tests 40,459 passed, 2 failed, 200 skipped, 16 todo, 46 expected fail of 40,723; exits 1, 1, 0, 0. The 8 red files of the first read are all green.
- The two reds. (1) tests/world/bodies/ice-phial.test.ts l.90: the record holds the dev ride by size and sum (295,483 B), the capture made it anew (293,150 B); owned by the bodies builder, ruled by the lead (lb31) to ride on, his measure anew in the round after. (2) tests/bots/main-held.test.ts l.60, "expected 40 to be less than 40": the table made anew at the join names main whole, and a clause of the test held the name shorter than a whole sha. The lead ruled road A (LB39: the table stands, the test yields).
- The last child (LB41, 12:20 AM): the riders builder's shell did not answer, his cure was written and measured in his tree but never committed; the lead gave his twelve lines and ruled that I lay them. ONE commit over 739d5cdb, that file alone: 362696a0684946ac1141f7560521a778ff631416, tree 4a83938e8257beb91eeb1ba72d469def3e714fe5. Before the commit the file alone 4 of 4 and tsc 0; skips --check PASS; pushed without force 12:22 AM and read back; tests/bots whole 40 files, 445 of 445 (292.88 s); reader 1 rode the one file alone on the new head, 4 of 4 (STATED). The riders builder's own line does not hold these lines: his next head must hold them or it clashes on that file.
- Counted apart on my whole tree: la3/level-2-ride 14 of 14 on 739d5cdb (at its place in the judged-again step I had ridden la2's by a slip: a lookup by basename picked the wrong folder); tests/ui/binders/land_view-panel.test.ts 8 of 8 (reader 3's one case that skips for want of research/); tests/sim/integration/run-clear.test.ts 16 passed, 4 skipped of 20 on 362696a0 (the enemies builder found it red on his heads alone with seed 20261204; at the join the contract's file holds seed 20261237).
- trial/t62c = 362696a0; main c0a13e39 untouched; over main 791 paths, 455 commits that are no merges and 99 merges, none without the trailer. The result went to the lead as lb-42 in three parts at 12:34 AM. The land stays at the lead's word.
- Lessons: a cure file that is made anew (the table) has its whole test folder ridden, not one file; a step that waits on another hand's sha is watched by ls-remote in short turns so that mail still comes in; when a hand is silent the lead names another within twenty minutes.

## For the round after B2 (heads named so far; the lead names the ONE list)

- Land 7 804896be, Land 5 27a00336, Land 8 80389e15, Land 4 d617a4b6, Land 6 610d3c01, elites f500a852, enemies b1c4043b, boss J 108 46d66f05 (over J 107 2ffb9f8b; not yet taken by the lead), boss roles b92e5fbb, riders 73a2148e, rider field 5374278e and ce43ea32, land rules cd5cc344, screens 3 c5b86653, screens 2 a16ad450, kit lines 07a2afab, app 774bae59, scene bc65ef1c, weapons 63b62048 (with the effects, both or neither), contract 9ebb8d3f (four over 24b251e8), knight c2e5501e, sheets 192bedfa, effects 1267445c, floors 58cc813c, scaffold cd06a242 (three browser checks owed on the round that joins it), tools f0a005e8, keeper 61268fdf, the lead's rows 02c69b10.
- Floor reader 6's map over 739d5cdb (STATED): 27 heads, 14 clean in a chain that never knots, 13 knot on six files: tests/tools/skips.list.ts (keep the trial's list, apply each head's removals and additions, then skips --check), work/reports/enemies_builder.md and rider_field_builder.md (keep both, newest on top), kit/REQUESTS.md (two rows R208; the lead's to close), parts/PARTS.json and pipeline/PICTURE-MEMORY.tsv (made files: take a side, run the maker, commit what it writes).
