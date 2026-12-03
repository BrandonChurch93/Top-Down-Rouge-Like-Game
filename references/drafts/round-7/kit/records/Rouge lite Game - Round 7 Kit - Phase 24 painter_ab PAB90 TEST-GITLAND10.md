# TEST-GITLAND10 (painter_ab, PAB90 job 1)

gitland10.sh is gitland9.sh plus one guard, placed after the fast-forward and the add. If this run made no commit and `git rev-list --count origin/main..HEAD` is 0, it prints "nothing to land", exits 0 and stops there: no merge, no landcheck, no push. The other changes are the header and usage lines and the `made` flag. The diff is in the mail.

The test ran on made-up repos under /dev/shm/pab90/ from 6:26:52 to 6:27:21 PM MT, Wed Dec 2, on git 2.53.0. The script is test90.sh, which uses pab89/test89lib.sh read-only, and the raw log is TEST-GITLAND10.log. No real remote was used and game/ was not entered. Every line below is a RESULT line of the log (MEASURED).

a. Nothing staged, and a second writer pushed while the fast-forward ran, through a wrapper that moves origin and then runs gitff8. gitland10 exited 0 with "nothing to land". Origin's head is "second writer during the ff". There are 0 merge commits in the clone and 0 in origin, and no landcheck line. HEAD is the commit it fast-forwarded to.
- For contrast, gitland9 on the same case exited 0 after pushing a merge, "Merge origin main … into the landing …". There is 1 merge commit in the clone and 1 in origin, and the merge's tree equals origin's tree before it. This is the edge root found.

b. Nothing staged and nothing new on origin. Exit 0 with "nothing to land". The working tree, index, HEAD and origin are all the same. Object files went from 4 to 4, and no merge message file was written.

c. The normal landing, with origin moving twice between root's commit and its push (PAB89 job 2c again). Exit 0 after 2 merges.
- Root's first commit is HEAD^1^1.
- Two parents, root's first. landcheck printed 3 PASS lines. Origin equals HEAD.
- Origin's tree is the second writer's last tree plus mine1.txt alone.
- Status gives 0 lines, and 5 entries are marked S.

d. A rerun after a refused push. In run 1 a pre-push hook refused every push, so it exited 12: "STOP: the push was refused 5 times; nothing forced". Then the writer moved origin. Run 2 printed "NOTE: HEAD is ahead by 1 and behind by 1 (a push was refused …" and "nothing new to commit (ahead of origin by 1)". It made 1 merge, whose HEAD^1 is root's commit, landcheck printed 1 PASS line, origin equals HEAD, and the exit was 0.
- My own slip: the log's figure "ahead of origin by 0 before run 2" is wrong. It was computed when the line was printed, after run 2. Run 2's NOTE line gives the true figure, ahead by 1.

e. DRYRUN=1 and ONLY= print the same output as gitland9, tool name aside. DRYRUN=1 printed "counts: 2 ??", and with ONLY= "counts: 1 ??". The working tree, index, HEAD and origin were unchanged, with blobs 0 to 0. A real ONLY= run on gitland10 landed "A …/records/mine1.txt" alone, with 0 merges.

## What else in gitland9 I would change before a second real landing (left unchanged)

Its two disk floors read `df .` while gitff8 reads free space on /. I would make both read / so that one figure governs. On game/ the two are the same disk.

Root's working picks; not Brandon's rule, not an approval.
