# TEST-GITLAND8 (painter_ab, PAB88 d)

Proof of gitff7.py and gitland8.sh on a made-up pair of repos under /dev/shm/pab88/d/. The script is test88d.sh and the raw log is TEST-GITLAND8.log. The run went from 05:23:19 to 05:23:29 PM MT, Wed Dec 2 2026, on git 2.53.0. No real remote was used and game/ was not entered. Every line under MEASURED is a RESULT line of that log.

## The made-up repos (built by the script)

- origin.git: a bare repo. uploadpack.allowFilter and allowAnySHA1InWant are on, which is what GitHub does (STATED, not measured on GitHub). receive.denyNonFastForwards is true, so a forced or non-fast-forward push would be refused.
- clone, shaped like root's: a plain origin, the dead promisor remote nolazy (/dev/null/no-lazy-fetch, blob:none) and extensions.partialclone = nolazy. It was cloned --filter=blob:none --no-checkout. The index came from read-tree HEAD and the working files were copied in. MEASURED: it holds 0 blobs, has 9 index entries, and git status is clean.
- w2, the second writer, pushes one commit. Under SKIP it adds new.txt and q.png, changes a.txt and stale.txt, and deletes b.txt. Under plain/ it changes x.txt, adds z.txt and deletes y.txt. At the top level it changes top.md and adds top2.md. Root's landing file is references/drafts/round-7/kit/records/mine1.txt (untracked).

## MEASURED

1. An edited skipped file stops the run before any write. a.txt was edited by hand. gitland8 exited 5 with "STOP: 1 working files differ from HEAD", and the working tree, the index and HEAD were the same as before.
2. The fetch brings 0 blobs and leaves the config file byte-equal. After the blob-free fetch, origin/main equals the second writer's head, the clone holds 0 blobs, and .git/config's sha256 is the same before and after. It was also byte-equal at the very end.
3. --dry prints the counts and writes nothing. Exit 0, and the working tree, the index, the blob count (0 and 0) and HEAD were all unchanged. The counts were: write 4, skip 4, remove 2 skipped working files (14 B), delete 2.
4. The floor stops the run before the first write. With FLOOR_B = 10^15 it stopped at plain/x.txt, and the working tree and HEAD were the same as before.
5. A stop midway is finished by a rerun. Only plain/x.txt's blob was held and the lazy address was made unreadable, so x.txt was written ('x v2') and the run stopped at plain/z.txt. HEAD was not moved. The next real run (run 1) finished: "written 4 file(s) 25 B; skipped 4 (skip-worktree); skipped working files removed 2 (14 B); deleted paths 2".
6. The fast-forward writes the plain paths only. On disk: x 'x v2', z 'z v1', y gone, top.md 'top v2', top2.md 'top2 v1'. research/round7/ holds only keep.txt and references/approved/ only p.png, the two untouched files. Blobs held went from 1 to 5 (the 4 plain blobs plus root's own mine1.txt). No skipped blob was fetched.
7. The skipped entries carry the skip-worktree mark and git status is clean. ls-files -v shows S for q.png, a.txt, new.txt and stale.txt, and H for the untouched keep.txt and p.png. git status --porcelain --untracked-files=all gives 0 lines.
8. The stale skipped file is removed. stale.txt held the old blob and is gone from disk; its index entry is the new blob, marked S.
9. The commit made on top holds exactly the origin head's tree plus the added file. ls-tree -r of the commit against ls-tree -r of the origin head it was built on differs by one line, "> 100644 blob 0b577e68… references/drafts/round-7/kit/records/mine1.txt". The landed commit of run 2 gives the same one-line difference against its parent 2ebcdc5.
10. Origin refuses the push when it moved in between, and a second run then lands. In run 1 a pre-push hook in the made-up clone made w2 push, and origin answered "! [remote rejected] HEAD -> main (incorrect old value provided)"; gitland8 exited 1. Run 2 printed "HEAD is ahead by 1 commit(s) that touch only root's folders … moving HEAD back to the merge base". It fast-forwarded over w2's second commit, committed again and pushed with exit 0. HEAD and origin main are both 496871f, and origin's history is base, writer 1, writer 2, Land: test.
11. The push is accepted without force. It is a plain push, origin has receive.denyNonFastForwards=true, and the push was accepted.
12. A run with nothing to do is level. gitland8 printed "nothing new to commit", exit 0, HEAD equal to origin main, status 0 lines. Then gitff7 printed "level with origin/main", exit 0.

## Changes beyond the order (root must judge)

- gitff7.py, MINE: it now names all four of root's folders. gitff6 named two. With two, the run after a refused push ended at gitff6's last check ("index differs from HEAD outside root's folders on 1 path", exit 7), because root's staged file under references/drafts/round-7/kit/ was counted as outside. That was MEASURED in TEST-GITLAND8_NOT-PROVED-run1-gitff7-first-draft.log. MINE is also step 2's stop list, so an incoming path under any of the four folders now STOPs the run.
- gitff7.py, diverged: gitff6 stops when HEAD is both ahead and behind. gitff7 still stops, unless every commit HEAD is ahead by is a single-parent commit touching only root's four folders. In that case HEAD is moved back to the merge base, after every check has passed and just before the first write, and the index and working files are kept. Without this, a second run after a refused push stops with "diverged" (MEASURED in the run-1 log). This is what makes item 10 land.
- gitff7.py, GITFF_GH: an env setting for the address the dead promisor is read as. The default is GitHub, as in gitff6.
- gitland8.sh, GAME and GITFF: env settings for the clone and the tool. The defaults are game/ and r6/tools/gitff7.py. The test sets them.
- gitland8.sh, the fetch: the fallback fetch of gitland7, which read the dead address as GitHub, is gone. If the blob-free fetch fails, the run STOPs with exit 8. The GH= line is kept but now unused.
- gitland8.sh, the floors: they still read df of "." (game/ is on /). In the test "." was /dev/shm, so the test set FLOOR_B=100,000,000. gitff7 reads free space on / itself.
- gitff7 cannot know the size of a blob the store does not hold. --dry and the counts print the bytes held plus a count of blobs not held. Bytes written are exact after the fetch.

## UNKNOWN (not built)

- GitHub itself: whether it serves a filtered fetch and single-blob fetches the same way as this local origin. GitHub's settings are STATED, not tested.
- The ordinary refusal "rejected (fetch first)", where origin moves before git push starts. Only the race inside the push, the old-value refusal, was built.
- A real full disk. The floor was tested with a made-up FLOOR_B, not with the disk filling.
- Size: 22,188 index entries and about 31,000 incoming paths, and the time diff-tree and update-index take at that size.
- Executable bits, symlinks and submodules incoming (the STOP for them is gitff6's own and was not exercised), and paths with odd bytes.
- ONLY= and DRYRUN=1 of gitland8 were not run. They are word for word gitland7.
- stage8.py was not run. It differs from stage7.py in the FLOOR_MIB line alone (diff MEASURED).

The earlier runs and drafts are kept under _NOT-PROVED names. The test dirs /dev/shm/pab88/, /dev/shm/pab88/b, /dev/shm/pab88/c and /dev/shm/pab88/d are kept, 445,120 B in all.

Root's working picks; not Brandon's rule, not an approval.
