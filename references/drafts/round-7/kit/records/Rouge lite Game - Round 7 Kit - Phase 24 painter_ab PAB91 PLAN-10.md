# PLAN-10 (painter_ab, PAB91 job 1): room by the proved tools, since ATT-TWIN-PLAN-9 and XZ-OFFER-9

Measured plan only. Nothing packed, linked, moved or removed by me (packing in memory to count). game/ never entered; r6/build15-prep/ left out; barred paths (seat, score, root_only, root_view, ROOT-ONLY, QUAL-) never opened.
Survey: survey91.py, Wed Dec 2 19:10:00 to 19:12:06 MST 2026 (.s91.json). Left out: 470 files written after 5:00 PM MT today, 35,402 with link count over 1 (landed files and earlier links), 1,602 barred.

- MEASURED: ATT-TWIN-PLAN-9 (195 rows) and XZ-OFFER-9 (106 paths) are carried out: all 195 copies share their attachment's inode; all 106 originals are gone and their .xz files are there.
- MEASURED: attachment twins now: 2 rows (ATT-TWIN-PLAN-10.tsv), 2,511 B, 8,192 B of blocks freed.
- MEASURED: cold-file offer now: 1 path (XZ-OFFER-10.txt), 172,775 B, 176,128 B of blocks, packs to 10,764 B; 163,840 B of blocks freed.
- MEASURED: held, not offered (OFFER-10.tsv, same rules as XZ-OFFER-9): 137 files, 45,555,712 B of blocks; 79 named by a tool or page (36,265,984 B), 20 in r6/state/ (7,540,736 B), 38 free under 64 KiB each (1,748,992 B).
- Total offered: 172,032 B of blocks on /. This does not answer the 160,980,856 B pack; that is JOB 2.
- MEASURED: I ran both DRYRUN lines below (they write nothing): att_twin_link1.py "2 filed copies, 2,511 B, 8,192 B of blocks; every one byte-equal to its attachment, both with link count 1"; xz_cold10.py "1 files, 172,775 B, 176,128 B of blocks".

## Commands for root (from /home/user/workspace; DRYRUN=1 first, then without)

- `PLAN=r6/marks/out/pab91/ATT-TWIN-PLAN-10.tsv DRYRUN=1 python3 -B r6/tools/att_twin_link1.py`
- `xargs -d '\n' -a r6/marks/out/pab91/XZ-OFFER-10.txt env DRYRUN=1 python3 -B r6/tools/xz_cold10.py`

Risks as in DISK-PLAN-9: R1 (xz) a reader of the original name fails until `xz -dk` is run; R2 (twin) one inode, the copy takes the attachment's file time.
