# TEST-GITLAND9 (painter_ab, PAB89 jobs 1 to 3)

These are made-up repos under /dev/shm/pab89/, with the stage8 tree under r6/marks/out/pab89/s8/ on /. git is 2.53.0. No real remote was used and game/ was not entered.

The scripts:
- test89.sh runs jobs 1 and 2; its raw log is TEST-GITLAND9-J12.log (5:49 to 5:50:04 PM MT).
- test89s.sh runs job 3; its raw log is TEST-GITLAND9-J3.log (5:51:23 to 5:53:31 PM MT).
- test89lib.sh is the shared builder and mkscale89.py writes the scale stream.

Every line under MEASURED is a RESULT line of those logs. Each made-up origin has uploadpack.allowFilter and allowAnySHA1InWant on (STATED to be what GitHub does) and receive.denyNonFastForwards = true.

## Job 1: landcheck1.py (MEASURED)

1. A clean commit, mine1.txt added under records/, gives exit 0.
2. A commit deleting research/round7/keep.txt gives exit 9: "D research/round7/keep.txt".
3. A commit changing plain/x.txt outside ALLOW gives exit 9: "M plain/x.txt".
4. A commit written from an index with the skipped folders missing, which is Project Planner's warning, gives exit 9: 6 D lines (research/round7 ×4, references/approved ×2).
5. A commit from `git add -A` over a tree without the skipped files, after a copy of the index lost its skip-worktree marks, gives exit 9: 4 D lines.
6. landcheck1 only reads: blobs held were 6 before and 6 after, and the working tree, index and HEAD were the same.

Can gitland8, as handed in, write such a commit by any path through it? On the three paths built, no (MEASURED):
- ONLY=: exit 0, and the pushed commit passes landcheck1 against its parent.
- A rerun after a stop midway (index not yet set, status " M plain/x.txt; D plain/y.txt"): exit 0, and the pushed commit passes landcheck1.
- A stale index with the skipped entries gone, or with their skip marks lost: exit 6, the "changed or new paths outside" STOP. Origin was not moved.

Why, read from the script (STATED, not a test): gitland8 stages only `git add -A <root's folders>`, and its status check stops on any change outside them before the commit. Paths not built stay UNKNOWN, such as a hand-made `git add -A` or `git commit` outside the tool.

## Job 2: gitland9.sh and gitff8.py (MEASURED)

The run: origin moved twice between root's commit and its push (a pre-push hook in the made-up clone; the first move adds and changes under SKIP, plain/ and the top level, and deletes some). gitland9 made 2 merges and exited 0.

7. Root's first commit keeps its hash. b709bd3 is HEAD^1^1, and it is on origin.
8. The merges have two parents in the right order. HEAD bd238f8 has parents 2876fe1 (root) and f973423 (origin). The first merge 2876fe1 has parents b709bd3 (root) and a9bf69d (origin). Each merge message ends with the trailer, exactly once.
9. landcheck1 passes against the new head. It printed 3 PASS lines and 0 FAIL, one before each push attempt.
10. The plain push is accepted with denyNonFastForwards set. Origin main is bd238f8, the same as HEAD.
11. Origin's tree is the second writer's last tree plus root's path. The ls-tree -r diff is one line: "> 100644 blob 0b577e68… references/drafts/round-7/kit/records/mine1.txt".
12. The skipped paths carry skip-worktree and git status is clean. S is set on q.png, a.txt, new.txt, s2.txt and stale.txt, and H on the untouched keep.txt and p.png. Status gives 0 lines, and on disk research/round7 holds keep.txt only. The stored remote.origin config holds url and fetch only.
13. The cap holds. When origin moved at every push, gitland9 made 3 merges, then exit 10: "STOP: origin moved again after 3 merges; the commit and the merges stay in place, nothing pushed". Origin does not hold root's commit.
14. A conflict stops the run with nothing written. When root and the other writer both changed r1.txt, gitland9 exited 11. HEAD is still root's commit and r1.txt still reads 'r1 root'.

## Job 3 (MEASURED)

15. Scale. The clone had 22,188 index entries, 0 blobs held and empty working files. The incoming delta was 31,186 A, 376 M and 47 D, made of 31,461 added or changed under SKIP, 101 elsewhere and 47 removals under SKIP.
- gitland9 exited 0 in 17.3 s wall time.
- 237 git processes were started through PATH. git's own child processes started by full path are not counted.
- The largest child process peaked at 59,788 KiB RSS.
- Written: 101 files, 2,889 B. Skipped: 31,461 (skip-worktree). Skipped working files removed: 335 (0 B, because they were empty). Deleted paths: 47.
- After the run, origin main equals HEAD, 31,461 entries are marked S, status gives 0 lines, 102 blobs are held, and landcheck1 passes. The test folder takes 8,784,098 B, and /dev/shm went from 144,035,840 to 140,283,904 B free.
16. Exec bits. An incoming plain 100755 file is written with mode 755 and indexed as 100755. Root's own 100755 file lands as 100755 and passes landcheck1.
17. Symlinks. An incoming symlink stops gitland9 with exit 5, "STOP: 1 incoming paths are links or submodules, e.g. plain/link", and HEAD is not moved. That is gitff6's own rule. Root's own symlink is landed as 120000 and passes landcheck1. Root must judge whether a link in records/ is wanted.
18. DRYRUN=1 and ONLY=, under a dry run, exit 0. gitff8 --dry exits 0. Across the three, the working tree, index, HEAD, blobs (0 to 0) and origin were all unchanged.
- DRYRUN=1 says "would git add -A references/drafts/round-7/kit references/kit/parts; counts 2 ??".
- DRYRUN=1 with ONLY= says "would git add -A references/drafts/round-7/kit; counts 1 ??".
- gitff8's count lines under --dry equal those of the real run that followed: 4 written, 4 skipped, 2 removed, 2 deleted.
- A real run with ONLY= landed "A …/records/mine1.txt" alone and left references/kit/parts/part1.txt untracked.
19. A full disk. FLOOR_B set 1 MB above /dev/shm's free space stopped gitland9 at its first check (exit 3, "STOP: disk has 137355264 B free, floor 138355264 B"). FLOOR_B above the free space on / stopped gitff8 before its first write (exit 1). In both, the tree, index and HEAD were unchanged.
20. stage8.py on a made-up r6/kit (a copy of the PAB88 draft, a made-up plan with 2 rows, GAME= a made-up game dir).
- DRYRUN=1: exit 0, 0 files made, "checks failed: 0, free disk 1277 MiB (floor 1200)".
- Real: exit 0, "made 2 hard links, created 6 folders; ran no git command". Each target has 2 links and the same inode as its source.
- It ran on / and not under /dev/shm because its 1,200 MiB floor is above /dev/shm's size (STATED from the code: KIT is the script's own parent folder).

## STATED and UNKNOWN

- gitland9 still reads its floors from df "." (game/ is on /). In the test "." was /dev/shm, hence FLOOR_B=60,000,000 there.
- gitff8 --to fetches the merge's plain blobs one by one, as gitff7 does for a fast-forward. "A blob the store does not hold stops the run" is applied to the merge itself: merge-tree runs with GIT_NO_LAZY_FETCH=1 and renames off. Its tree and commit objects are written into .git/objects before gitff8 runs. No working file, index entry or ref is written before the checks pass.
- The setup line "status lines 1" in the J3 log is root's untracked mine1.txt. The script makes it before that line (STATED from the script order).
- It is UNKNOWN how the timing scales with real blob sizes (here 2,889 B were written), and how long GitHub takes for 101 single-blob fetches. The local fetches were fast.
- GitHub's own behaviour stays UNKNOWN until root's first real run. In it I would watch for:
  - whether the blob-free fetch is served as filtered (a pack of trees, little data, blobs held unchanged);
  - whether single-blob lazy fetches succeed through the nolazy address read as GitHub;
  - whether .git/config is byte-equal afterwards;
  - whether GitHub refuses the push with "fetch first" or the "incorrect old value" form;
  - the wall time and the number of git processes;
  - free space on / before and after.
- Test leftovers are kept, none removed: /dev/shm/pab89, about 13 MB including a 2-minute repro clone scale-st, and r6/marks/out/pab89/s8.

Root's working picks under Project Planner's condition; not Brandon's rule, not an approval.
