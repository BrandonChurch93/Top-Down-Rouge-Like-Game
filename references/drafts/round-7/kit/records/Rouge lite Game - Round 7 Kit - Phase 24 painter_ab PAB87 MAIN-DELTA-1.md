# MAIN-DELTA-1 (painter_ab, PAB87 job 1)

MEASURED through the GitHub API only (gh api; no git command, game/ not entered). Base 8514252fe0ce8543da7299366419db09bc7fed97 (root's clone HEAD, STATED by root). Head 52649d18e2206bee48e4fa76c5fa0adea8955181, read at 05:01:21 PM MT, Wed Dec 02 2026; the walk ended 05:12:11 PM MT. Chain: 11 commits, each with one parent (MEASURED), base reached.

## How the 300-file cap of the compare listing was passed

- The compare listing (compare/8514252f...main) returned 300 files, its cap, for 11 commits. It was not used for paths.
- Instead the two root trees were diffed: non-recursive tree reads, going down only into subtrees whose sha differs. Every tree read was checked as not truncated. A path is added, changed or removed where its blob sha or mode differs.
- The same diff was run for each of the 11 commits against its parent; the last commit holding a path is the one named. 1281 tree reads, 1294 API calls in all (ledger .delta87-ledger.tsv).

## Totals (MEASURED)

- Paths that differ: 31609 (added 31193, changed 369, removed 47).
- A fast-forward would write into the working copy added plus changed: 2,357,484,859 B in 31562 files (bytes at head, from the tree entries). Removed: 47 files, 7,466,007 B at base, which it would delete.
- Submodule entries (type commit) among them: 0.

| top-level folder | added | B added | changed | B changed (at head) | removed |
|---|---:|---:|---:|---:|---:|
| research | 30950 | 1,845,625,955 | 328 | 71,501,144 | 47 |
| references | 184 | 429,077,582 | 7 | 2,062,594 | 0 |
| game-plan | 37 | 4,073,898 | 32 | 4,370,172 | 0 |
| kit | 20 | 443,537 | 0 | 0 | 0 |
| (top files) | 1 | 54,443 | 2 | 182,813 | 0 |
| config | 1 | 92,721 | 0 | 0 | 0 |

## The 11 commits (MEASURED)

| commit | committer date (UTC) | paths it changed | first line |
|---|---|---:|---|
| c34ab152 | 2026-12-02T18:10:03Z | 8274 | Round 7: compose tool release 6a and the records of the composed screens |
| 6f9caf6e | 2026-12-02T18:13:17Z | 22219 | Round 7: helpers' reports, the lead's folder and the round's top files |
| ec5d0c94 | 2026-12-02T19:09:38Z | 30 | Plan: the rulings LR333 to LR477 written into the plan files |
| 02130a15 | 2026-12-02T19:09:39Z | 14 | Plan: rows LR333 to LR477, the cures and section 12 (assembly stage 1) |
| 5cf695e2 | 2026-12-02T19:10:33Z | 52 | Plan: the final assembly, rows LR478 to LR517, stores and pack pages |
| 291981f5 | 2026-12-02T20:41:15Z | 206 | Kit: the build kit for Dusk Knight |
| f4b345cf | 2026-12-02T20:41:15Z | 2 | Kit: record the commit that laid it |
| 540d55cd | 2026-12-02T22:20:06Z | 697 | Sound: the plan's sound list, the music Brandon supplies, ruling LR518 |
| 1bae1818 | 2026-12-02T22:22:16Z | 204 | Kit: the fixes after Partner's check, and the plan's commit named |
| 21caaf2b | 2026-12-02T23:24:37Z | 145 | Kit: the six small mends after Partner's second check |
| 52649d18 | 2026-12-02T23:56:07Z | 1 | Build: Phase 0 started; shared rules copied again at 7921650, less the account lines |

## Twenty largest files written (added or changed, bytes at head)

- 14,111,377 B, changed, c34ab152, research/round7/compose/k-measure/k_ties.tsv
- 7,798,428 B, added, 6f9caf6e, research/round7/lead/farm/r2/layouts_r2.tar.gz
- 4,889,732 B, added, 6f9caf6e, research/round7/reports/screen_compose_pilot/out/faces_crops_upright.png
- 4,881,947 B, changed, c34ab152, research/round7/compose/k-measure/k_seams.tsv
- 4,650,360 B, added, 540d55cd, research/round7/reports/plan_assembler/stage2.patch
- 4,646,203 B, added, 540d55cd, research/round7/reports/plan_assembler/run3/preview.patch
- 4,528,449 B, added, 6f9caf6e, research/round7/lead/integrate3/push/manifest_push.tsv
- 4,467,829 B, changed, c34ab152, research/round7/compose/k-measure/k_measure.tsv
- 4,264,619 B, added, 291981f5, references/approved/Dusk Knight - Approved - FX7-1 - Crowded test view Borderland Keep - 1672x941.png
- 4,193,161 B, added, 6f9caf6e, research/round7/reports/screen_compose_pilot/out/faces_crops_sideways.png
- 3,986,363 B, added, 291981f5, references/approved/Dusk Knight - Approved - FX4-7_m1 - Frost death moment 1 of 3 - 1672x941.png
- 3,960,159 B, added, 291981f5, references/approved/Dusk Knight - Approved - FX4-7_m2 - Frost death moment 2 of 3 - 1671x941.png
- 3,945,691 B, added, 291981f5, references/approved/Dusk Knight - Approved - LA7 - Land 7 the fae land - 1672x941.png
- 3,945,691 B, added, 6f9caf6e, research/round7/reports/g23_ladder_sheet_builder/honest_paint_3/in/Rouge lite Game - Round 4 LA7 - Clean - 1672x941.png
- 3,917,180 B, added, 291981f5, references/approved/Dusk Knight - Approved - LA5 - Land 5 Frostpeak Pass - 1672x941.png
- 3,917,180 B, added, 6f9caf6e, research/round7/reports/g23_ladder_sheet_builder/honest_paint_3/in/Rouge lite Game - Round 3 LA5 - Clean - 1672x941.png
- 3,905,003 B, added, 291981f5, references/approved/Dusk Knight - Approved - FX4-7_m3 - Frost death moment 3 of 3 - 1671x941.png
- 3,882,229 B, added, 291981f5, references/approved/Dusk Knight - Approved - FX5-1 - Storm attack - 1672x941.png
- 3,867,274 B, added, 291981f5, references/approved/Dusk Knight - Approved - SC4 - Finished game view Scorched Wastes - 1672x941.png
- 3,860,909 B, added, 291981f5, references/approved/Dusk Knight - Approved - LA2 - Land 2 Blackwood Weald - 1672x941.png

## Paths under root's four landing folders

### references/drafts/round-6/: 0 paths
- by commit: none

### research/round6/run-tools/: 0 paths
- by commit: none

### references/drafts/round-7/kit/: 0 paths
- by commit: none

### references/kit/parts/: 0 paths
- by commit: none

## UNKNOWN

- What the fast-forward costs on / beyond these bytes: git objects (.git), the index, and how r6/tools/gitff6.py writes. Bytes here are file sizes, not blocks.
- Whether main moved after 05:01:21 PM MT, Wed Dec 02 2026: the head was read once, at the start.
- Who pushed each commit: the commit's author and committer fields are in the ledger reads, not judged here.
- The working copy itself (game/) was not read, so whether it is really at 8514252f is STATED by root, not measured by me.
