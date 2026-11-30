# Disk plan for the kit landing

Written by painter_ab for root, 07:17 MT, Mon Nov 30 2026. Read-only: nothing was deleted, moved or linked, and no git command was run. Labels: MEASURED = read from the disk now; STATED = from a named file or name; UNKNOWN = not found out.

Free disk now: 1,544,581,120 B = 1473.0 MiB (MEASURED, df, 07:17 MT). It was 1,506 MiB at 07:07, so something else is writing.

## (a) What the commit would add

Git stores each new file once as a zlib-compressed loose object. The default level for loose objects is 1 (STATED, git core.loosecompression), and each object takes whole 4 KiB blocks on disk. I compressed every staged file at level 1 and rounded each up to 4 KiB (MEASURED). PNG and WebP barely shrink; text shrinks a lot. Not counted: trees, the commit object, index growth (well under 1 MiB together), and any blob the repo already holds (UNKNOWN; I ran no git command, but these are new Round 7 files, so likely none).

| part | kind | files | file bytes | zlib-1 bytes | on disk, 4 KiB blocks | MiB on disk |
|---|---|---|---|---|---|---|
| STAGE-PLAN main tables (338 links) | raw | 18 | 62,399,960 | 59,976,199 | 60,022,784 | 57.2 |
| STAGE-PLAN main tables (338 links) | records | 41 | 170,515 | 48,789 | 167,936 | 0.2 |
| STAGE-PLAN main tables (338 links) | readings | 143 | 4,696,364 | 531,587 | 880,640 | 0.8 |
| STAGE-PLAN main tables (338 links) | proofs | 136 | 64,265,806 | 63,840,304 | 64,131,072 | 61.2 |
| 44 late rows, root kind picks | records | 19 | 47,367,536 | 44,578,867 | 44,625,920 | 42.6 |
| 44 late rows, root kind picks | readings | 8 | 35,987 | 13,832 | 36,864 | 0.0 |
| 44 late rows, root kind picks | not staged | 2 | 6,010,880 | 0 | 0 | 0.0 |
| 44 late rows, root kind picks | proofs | 12 | 15,028,861 | 15,003,288 | 15,028,224 | 14.3 |
| 44 late rows, root kind picks | raw | 3 | 6,736,332 | 6,220,617 | 6,225,920 | 5.9 |
| total | | | | | 191,119,360 | 182.3 |

- Main tables only: 119.4 MiB. With the late rows: 182.3 MiB (MEASURED estimate). The two late tars of singly staged files (K24 Record.tar and K24 Whole Piece Readings.tar) are not staged, per your kind rule; the other seven late tars, staged under records, are 47,155,200 B.
- Free after the commit with nothing removed: main only 1353.6 MiB; with late rows 1290.8 MiB. Both are under the 1,430 MiB landing floor. Since the floor is checked before the commit, the commit would leave free disk under 1,430 MiB, though still above the 1.2 GB hard stop.
- To end at 1,750 MiB or more, the removals must free 396.4 MiB (main only) or 459.2 MiB (with late rows).

## (b) Folders under r6/tmp, /tmp and r6 deliver-build and -prep, largest first

"Frees" counts only files whose link count is 1 (your rule). "All links inside" also counts a file whose every link lies inside that one folder, so it is freed when the whole folder goes. "Linked from" counts files in the folder that share an inode with a file under game/, r6/deliver, r6/preview/site or r6/kit/. All MEASURED. Bytes are file sizes (apparent), not blocks.

| folder | files | bytes | frees (link count 1) | frees (all links inside) | linked from game / r6/deliver / r6/preview/site / r6/kit |
|---|---|---|---|---|---|
| `r6/build15-prep` | 18873 | 5,191,587,164 | 22,884,725 | 32,305,536 | game 971 |
| `r6/tmp/prev-deploy` | 3120 | 857,441,069 | 0 | 0 | game 159 |
| `r6/deliver-build13` | 230 | 310,935,213 | 106,291,989 | 106,291,989 | r6/deliver 101 |
| `r6/deliver-build12` | 215 | 118,222,763 | 4,840,670 | 4,840,670 | r6/deliver 93 |
| `r6/tmp/tklook` | 59 | 31,094,903 | 31,094,903 | 31,094,903 | none |
| `r6/tmp/look14` | 87 | 28,959,120 | 28,959,120 | 28,959,120 | none |
| `r6/tmp/prev16` | 43 | 25,884,175 | 25,884,175 | 25,884,175 | none |
| `r6/deliver-build11` | 92 | 23,508,883 | 43,409 | 43,409 | r6/deliver 91 |
| `r6/tmp/pE` | 8 | 12,805,331 | 0 | 0 | r6/kit 8 |
| `r6/tmp/pC` | 8 | 12,520,047 | 12,520,047 | 12,520,047 | none |
| `r6/tmp/read14` | 10 | 12,172,763 | 12,172,763 | 12,172,763 | none |
| `r6/tmp/lay6_out` | 7 | 6,311,124 | 6,311,124 | 6,311,124 | none |
| `/tmp/dk_clean` | 10 | 5,092,411 | 5,092,411 | 5,092,411 | none |
| `r6/build16-prep` | 8 | 4,191,084 | 3,966,400 | 3,966,400 | game 2 |
| `r6/tmp/k15t3` | 6 | 3,366,362 | 3,366,362 | 3,366,362 | none |
| `/tmp/stag` | 12 | 3,221,955 | 3,221,955 | 3,221,955 | none |
| `r6/tmp/s4` | 5 | 2,073,797 | 2,073,797 | 2,073,797 | none |
| `/tmp/k01t3` | 8 | 2,073,543 | 2,073,543 | 2,073,543 | none |
| `r6/tmp/hosted_data6.js` | 1 | 1,994,993 | 1,994,993 | 1,994,993 | none |
| `/tmp/k26` | 3 | 1,800,057 | 1,800,057 | 1,800,057 | none |
| `r6/tmp/blind` | 7 | 1,790,932 | 1,790,932 | 1,790,932 | none |
| `/tmp/index_before_ff_0050` | 1 | 1,702,891 | 1,702,891 | 1,702,891 | none |
| `r6/tmp/desk-laneretakes` | 3 | 1,683,671 | 1,683,671 | 1,683,671 | none |
| `r6/tmp/b5look` | 6 | 1,415,373 | 1,415,373 | 1,415,373 | none |
| `r6/tmp/desk-at170` | 3 | 1,316,830 | 1,316,830 | 1,316,830 | none |
| `r6/tmp/qa` | 4 | 1,056,981 | 1,056,981 | 1,056,981 | none |
| `r6/tmp/edge0148` | 8 | 986,637 | 986,637 | 986,637 | none |
| `/tmp/playwright_chromiumdev_profile-jMNUUi` | 129 | 981,316 | 981,316 | 981,316 | none |
| `r6/tmp/deploy_raw_preview_try_2245.json` | 1 | 786,952 | 786,952 | 786,952 | none |
| `r6/tmp/s5_at185_bottom.png` | 1 | 786,290 | 786,290 | 786,290 | none |
| `r6/tmp/look0227` | 5 | 747,587 | 747,587 | 747,587 | none |
| `/tmp/ui66` | 13 | 726,056 | 726,056 | 726,056 | none |
| `r6/tmp/stronger_EN127-2_t2` | 6 | 693,249 | 693,249 | 693,249 | none |
| `r6/tmp/stronger_EN127-1_t2` | 8 | 672,964 | 672,964 | 672,964 | none |
| `r6/tmp/stronger_EN126-2_t2` | 6 | 566,457 | 566,457 | 566,457 | none |
| `r6/tmp/stronger_EN127-2_t1` | 4 | 554,882 | 554,882 | 554,882 | none |
| `r6/tmp/stronger_EN126-2_t1` | 4 | 494,529 | 494,529 | 494,529 | none |
| `r6/tmp/stronger_EN127-1_t1` | 4 | 480,964 | 480,964 | 480,964 | none |
| `r6/tmp/at170_cmp.jpg` | 1 | 423,891 | 423,891 | 423,891 | none |
| 277 smaller entries (under 400 KB each) | 452 | 4,294,544 | 4,293,438 | 4,293,991 | 0 entries linked |

Notes:
- `r6/tmp/prev-deploy` holds one folder, `rr6-deploy.0238`: a hard-link snapshot of `rr6-deploy/` (MEASURED). Of its 3,120 files, 3,100 share the inode of the file at the same path in `rr6-deploy/` now. Twenty (index.html, style.css, app.js, data6.js and 16 assets6 files) have a different inode from today's `rr6-deploy/`; no file exists only in the snapshot, and `rr6-deploy/` has 3 files the snapshot lacks. The source, `rr6-deploy/`, still exists. The name says 02:38 (STATED by name); the folder time reads 04:25 MT (MEASURED). Every file in it has a link count of 8 to 12, so removing it alone frees 0 bytes (MEASURED). Its other links are in r6/build15-prep, rr6-deploy, rr5-deploy, rr-deploy, r6/tests, game/references (159 files), r6/clean and r6/tk.
- `r6/build15-prep` is 5.19 GB of names but only 22.9 MB with link count 1. 971 of its files are linked from game/.
- `r6/tmp/pE` is Packet E, all 8 files linked from r6/kit/packets/kbb_E; it frees 0. `r6/tmp/pC` (Packet C) is not linked from r6/kit and frees 12.5 MB.
- /tmp is on the same disk as the workspace (MEASURED, same device). Its many hash-named folders belong to other helpers' sessions (owner UNKNOWN); the Playwright profile may be in use.

## (c) Proposal, smallest safe set first

Cumulative frees, counted together (a file linked only between two removed folders is freed when both go), MEASURED:

| step | removes | folders | frees, cumulative | MiB | free after main-only commit | free after commit with late rows |
|---|---|---|---|---|---|---|
| A | r6/tmp look and copy folders (all of r6/tmp except prev-deploy and pE) | 97 | 141,228,094 | 134.7 | 1488.3 | 1425.4 |
| B | /tmp (everything) | 212 | 158,727,746 | 151.4 | 1505.0 | 1442.1 |
| C | r6/build16-prep and r6/build15-prep | 2 | 194,999,682 | 186.0 | 1539.6 | 1476.7 |
| D | r6/deliver-build11, 12, 13 | 3 | 383,939,605 | 366.2 | 1719.8 | 1656.9 |
| E | r6/tmp/prev-deploy and r6/tmp/pE | 2 | 393,340,482 | 375.1 | 1728.7 | 1665.9 |

- Every folder in scope together frees 375.1 MiB. That is short of the 1,750 MiB target by 21.3 MiB with the main tables only, and by 84.1 MiB with the late rows (MEASURED). No set inside r6/tmp, /tmp and the deliver-build and -prep folders reaches 1,750.
- Removing r6/tmp/prev-deploy alone frees 0, so it is not a first candidate by bytes. It frees about 9 MiB only after steps A to D, because its files are also linked from build15-prep and others.
- Safety of each step (my reading; root decides):
  - A: r6/tmp look and copy folders. Nothing under game/, r6/deliver, r6/preview/site or r6/kit links into them (MEASURED). Who made each one is mostly UNKNOWN. It holds the Packet C copy pC; keep pC if the Packet C forms are still being filed.
  - B: /tmp. 16.7 MiB. Other helpers' sessions may be using it (UNKNOWN), so it is lowest value and not quite safe.
  - C: the build15 and build16 prep folders. They free 34.6 MiB more. 973 of their files are linked from game/; those links stay intact, but the prep folders may be what a rebuild would need (UNKNOWN).
  - D: deliver-build11, 12 and 13. They free 180.2 MiB, the biggest gain. 285 of their files are linked from r6/deliver and stay intact there. 106 MB in deliver-build13 exists nowhere else; what it is is UNKNOWN to me. Remove it only if those builds are finished.
  - E: prev-deploy and pE. About 9 MiB, and only after A to D. rr6-deploy is the live copy.
- Outside your scope, the largest bytes with link count 1 (MEASURED; per file, not counted together) are: r6/tk 239 MiB, r6/gen 156 MiB, r6/packets 146 MiB, r6/q7 139 MiB, r5/refs 132 MiB (Round 5: never change it), r6/sweep 83 MiB, r6/outbox 80 MiB, motion-test/.git 76 MiB and r6/stage14 50 MiB. In r6/packets, the reader-packet tars hold 25.5 MB (at93-1-m7) and 19.2 MB (t5-ties/L8). L7 and L8 still have open seats, so I would keep those.
- My proposal (PROPOSAL):
  1. Land the main tables first and the late rows in a second commit. Hold back the four largest late tars (Packet E proofs and record 26.6 MB, Job 4 11.2 MB, Job 3 Way 2 Proof 4.0 MB, K26 Whole Piece Readings 3.3 MB) until disk allows.
  2. Before the first commit, steps A to E in order (A, C and D carry almost all of it): 375.1 MiB counted together, which leaves about 1,728.6 MiB after the main-only commit.
  3. Add one folder outside the scope that frees at least 22.3 MiB, for example r6/stage14 if its round is done. The main-only commit then ends at about 1,750 MiB. Landing the late rows needs about 62.9 MiB more after that.
- None of this can be done by me: you asked for read-only work, and deletions are yours to approve.
