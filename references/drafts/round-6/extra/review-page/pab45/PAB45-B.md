# PAB45 B: build 19 tool (painter_ab, Mon Nov 30 2026, 7:26 PM MT)

Tool: r6/kit/out/pab45/build19.py. It reads rr6-deploy/ (read only), a LANDED file (default r6/kit/out/pab44/LANDED.b18b.proposed.json; --landed for b18) and the ledger r6/kit/out/pab45/ground_marks_done.tsv (the 4 UI86 plate 1 rows, PAB42b). It writes to --out (default /dev/shm/pab45/b19): data6.b19.proposed.js, LANDED.b19.proposed.json, assets6/shown/<new takes>, b19-rr6-index.html.patch, b19-differences.tsv, ground_marks_done.b19.tsv, b19-proof.json. Any failed check stops it before anything is written.

## What the hand-in list must contain
A UTF-8 TSV, one header line exactly:
still_id, page, tile, take, new_take_file, new_take_sha256, record_line, bare_floor_file, bare_floor_sha256, measured_by

- still_id: the id as in r6/out/m5c/MW_labels/MW-LABELS-STILLS.tsv (e.g. AT4-1_m1_t1), not already in the ledger, once only.
- page: 6. Round 5 rows are refused (root's call; no Round 5 file changes).
- tile: the List B tile of that row (e.g. AT96-1).
- take: the new take's number (whole number).
- new_take_file, new_take_sha256: an absolute path to the .webp/.jpg/.png, and its sha256.
- record_line: one-line JSON, keys in this order: tile, pic, take, verdict, shown, file, reference, faults (evidenceOnly optional before faults). pic = <tile>_m<k>; shown true; verdict unreviewed, pass or fault; file = "clean/Rouge lite Game - Round 6 <pic> take <take> - Clean - <W>x<H>.<ext>" with the take's real pixel size.
- bare_floor_file, bare_floor_sha256: the bare-floor picture and its sha256.
- measured_by: who measured that the mark is gone, and in which file. Must not be empty.

## Dry run (MEASURED)
Made-up list of three DRY stills (r6/kit/out/pab45/DRY-list.tsv; synthetic images marked DRY RUN in /dev/shm/pab45/dry): AT21-1_m1_t1 (AT113-1, its only row), AT4-1_m1_t1 and AT4-1_m2_t1 (AT96-1, 1 of 3 rows left after). Output /dev/shm/pab45/b19dry; proof copied as DRY-b19-proof.json, differences as DRY-b19-differences.tsv.
- data6 and LANDED reverse to base byte for byte: true, true.
- Pictures added: the 3 new takes only; removed: none; assets missing: none; tellKeys unchanged; only AT113-1 and AT96-1 changed.
- groundMarks Round 6: 22 done 45 left -> 25 done 42 left; left equals List B less ledger: true.
- AT113-1 label line removed (no rows left). AT96-1 label kept (AT4-1_m3_t1 left).
- DOM stand-in (node, not a browser): 0 errors; top line "... 25 pictures done, 104 left. On this page (Round 6): 25 done, 42 left. ..."; new and kept takes in view on all 3; old label off AT113-1, on AT96-1.
- rr6-deploy: 3127 files, listing hash (path, size, mtime) the same before and after; data6.js, app.js, index.html sha256 unchanged.
- Bad list (duplicate, wrong sha256, wrong tile): stopped with 3 named failures, nothing written.

## Choices for root (PROPOSAL)
1. The kept old picture gets evidenceOnly true (pick 120 (b)); --no-evidence-only drops it.
2. New code is <tile>_m<k> even where the old code was r5:... or ..._c; stamp "<tile> m<k>, take <n>".
3. A label loses only painter_ef's words ("Ground mark being removed (Brandon, Nov 30)." to "Repaint in work."); later words stay (UI86-1's plate 1 words would stay). Where rows remain, the label is kept as is, and its moment words go stale (dry run: AT96-1 still says "Moments 1 to 3"): those need root's wording.
4. data6 "files" goes up by the number of new assets.
5. LANDED: the record goes after the last entry of the same pic, or after the tile's last entry (Round 5-sourced moments have none). Indices in the differences are positions at insertion.
6. Default LANDED base is b18b; revision 4 still pins b18. Root's call.
UNKNOWN: how it looks in a real browser; I have none.
