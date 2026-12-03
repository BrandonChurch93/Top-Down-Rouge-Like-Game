# DISK-PLAN-10 (painter_ab, PAB109)

Measured plan and two tools for root. Nothing on the real disk was linked, removed or marked by me; both tools ran only on made-up trees under /dev/shm/pab109/ (removed after). game/ was never entered: the survey read root's list and one stat of the folder game itself (its device). Paths holding seat, score, root_only, root_view, ROOT-ONLY, QUAL- and my never-open paths (pcd71, 74, 76-80, 83, AT1-1, AT2-5, AT93-1) were not opened.

## Does it reach 1,400,000,000 B

| step | tool | files | B freed (blocks) | free on / after |
|---|---|---:|---:|---:|
| now (4:45:04 AM MT, statvfs) | - | - | - | 1,281,015,808 |
| 1 twins linked to the clone's files | twin_link2.py, TWIN-PLAN-10.tsv | 7,653 twins | 47,157,248 (MEASURED, twin blocks) | 1,328,173,056 |
| 2 src/ and tests/ marked skip-worktree, files removed | clone_skip1.py src/ tests/ | at most 1,259 | at most 34,004,992 (root's list: src 30,048,256 in 977, tests 3,956,736 in 282) | at most 1,362,178,048 |

- MEASURED: both steps together end at most at about 1,362,178,048 B, at least 37,821,952 B short of 1,400,000,000 B. They do not reach the line.
- MEASURED: no plan row has its clone file under src/ or tests/, so the two steps do not overlap.
- STATED: step 2's figure is the list's single-link files under src/ and tests/; the tool removes only tracked files whose bytes equal their blob, so the real figure is at most that (UNKNOWN until root's DRYRUN prints it).
- MEASURED: 3,931 rows (23,597,056 B) link a twin to a clone file under root's own four folders (research/round6/run-tools 2,256 rows 13,860,864 B; references/drafts/round-6 1,663 rows 9,449,472 B; the rest under round-7/kit). If root ever writes one of those clone files in place, the twin changes with it. Root may leave them out; step 1 then frees about 23,560,192 B.
- STATED: the largest file sets of the clone (references/drafts/round-5: 266,620,928 B on disk, 247,296,000 B in 1,133 jpg) have no single-link twin outside game/ except 2,772 small rows (11,976,704 B). The line could be crossed only by not keeping those files in root's clone (clone_skip1.py accepts references/drafts/round-5/: it is not under or holding one of root's four folders). That is root's pick, not offered here.

## Step 1 by the twin's top folder (MEASURED; rows, B freed)

See TWIN-SURVEY-10.txt for the full list. Largest: r5/ 2,774 / 11,988,992; r6/run-tools/ 1,221 / 7,880,704; r6/prompts/ 1,562 / 6,733,824; r6/marks/ 15 / 3,866,624; r6/pp/ 232 / 3,338,240; r6/kit/ 114 / 2,539,520; r6/code/ 244 / 2,260,992; r6/review/ 488 / 2,101,248; r3/ 189 / 1,003,520; r6/sweep/ 186 / 933,888; r4/ 202 / 888,832; r6/inbox/ 56 / 815,104; blender-test/ 86 / 778,240; the other 21 folders 1,026,048 in all.
Rows to weigh (STATED): r6/tools/ 27 rows (204,800 B) are root's tools; r6/marks/out/pcd67 2 rows (2,625,536 B) are painter_cd's folder; r6/kit/redraw/ 101 rows are saved mails and orders. None lies in pab90 to pab109.

## Commands (DRYRUN=1 first; run from /home/user/workspace)

- Step 1: `DRYRUN=1 PLAN=r6/marks/out/pab109/TWIN-PLAN-10.tsv python3 -B r6/marks/out/pab109/twin_link2.py`, then the same without DRYRUN=1. To leave a folder out, root writes a copy of the plan without its rows (the header stays) and names that copy in PLAN=.
- Step 2: `DRYRUN=1 python3 -B r6/marks/out/pab109/clone_skip1.py --repo /home/user/workspace/game src/ tests/`, then the same without DRYRUN=1. At one working file that differs from its blob it stops and lists them; nothing is written.
- After step 2, the next landing: `GITFF_SKIP=assets-src/:pipeline/:references/working/:public/:src/:tests/` (root's pick).

## What could go wrong

- twin_link2.py: no byte is lost. A twin and its clone file share one inode, so a later write in place through either path shows in both; the twin takes the clone file's mode and times. The clone file keeps its inode, bytes, mode and mtime; its ctime and link count change, so git may re-read those files once at the next index refresh (content the same). A clone file git later replaces (new file, rename) leaves the twin with the old bytes, which is safe.
- clone_skip1.py: it compares raw bytes (as git hash-object --no-filters). A working file that git wrote through an eol rule (CRLF) differs and stops the run (test case 2c); root then decides, by hand, file by file. A stop between removal and setting the bit leaves deletions that a rerun finishes.
- UNKNOWN: how far free on / falls meanwhile from other work (it fell 2,301,952 B between 4:41:29 and 4:45:04 AM MT).
