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

The end of round A (the steps after the push, the four answers) is written below when it stands.
