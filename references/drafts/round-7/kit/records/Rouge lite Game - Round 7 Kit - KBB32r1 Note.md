# Rouge lite Game — KBB32-r1 (knight_builder_b)

Corner-join seams of the 74 KBB32 lays, read again on true under-layers. Clock (America/Boise, MT): reading 18:16:25 to 18:20:22; note written after 18:25, Mon 30 Nov 2026. Pictures only; this proposes nothing and approves nothing. A count is not an approval.

## What was wrong (MEASURED)
- In KBB32, /tmp/p28/parts_under had clear frame files only for card.frame.default and card.frame.cosmetic.2, .3 and .5. For the other frame parts the "under-layer" was laid with the painted frame, so 50 of the 70 aligned lays had an under-layer equal to the lay pixel for pixel (max diff 0). Check: /tmp/p33/under_check.json.
- Root's ruling (18:14, STATED): the bins of those 50 count as not judged (ground not proved) until this r1; the 20 read on true under-layers stand.

## What was done (MEASURED)
- A clear parts folder for all 21 frame parts: /tmp/p33/r1/parts_under_all, made by kbb32r1_clear.py (record clear.json). Its parts.json equals parts_meas2 (sha 4f4c4694…).
- The 50 wrong under-layers were deleted at 18:13 MT and laid again into a new folder, /tmp/p33/r1/under51 (not into the old paths). File kbb32r1-7-replaced-unders.tsv has each old file, its bytes, the sha256 it had (equal to its lay picture), and the new file and sha256. Proof: L11 was laid into under51 as well, and it equals the KBB32 L11 under-layer (max diff 0).
- The reader kbb32r1_read.py is kbb32's reader plus one guard. If an under-layer equals its lay pixel for pixel, the lay is refused and binned "not judged (under-layer equals the lay: ground not proved)".
- The guard was proved before it judged (kbb32r1-9-mustfail.tsv). On a planted case (L24 with its own lay as under) it refused 1 of 1. On the KBB32 under set as filed it refused 50 of 74, exactly the 50 wrong ones. On the r1 set it refused 0. The smallest under-vs-lay max diff on r1 is 126 of 255.

## Results (MEASURED; spec kbb32-spec.md 5ad19ff6…, gate kbb32_gate.py)
- Lays: 9 passed, 35 fault, 26 not judged, 4 not judged (record not proved).
- Seams (560 read): 201 passed, 192 fault, 63 ties (to three blind readers), 104 not judged (fewer than 30 ordinary places).
- The 20 lays read on true under-layers in KBB32 are unchanged in every number and bin.
- The 50 relaid lays moved like this: 18 fault to fault, 15 not judged to not judged, 10 not judged to fault, 4 passed to passed, 3 passed to fault (kbb32r1-6-moves.tsv).
- Passed lays: L05, L06, L07, L08, L29, L32, L34, L35, L36.
- card.frame.gold L15 to L19 all fault now. L04, L20, L22, L58, L59, L64, L65 and L66 moved to fault.
- card.frame.cosmetic.1, .4 and .6 still fault on all 8 seams of every judged lay.

## Lays deleted for room (STATED, root 18:2x)
- The 32 lay pictures in /tmp/p31/lay32 were deleted at 18:23 MT for disk room. They are made by code and are not takes.
- Each one's sha256 is in kbb32r1-8-lay32-hashes.tsv, and the full file list with hashes before deletion is in lay32_record/files_before_delete.tsv.
- To rebuild: `python3 /tmp/p25/kbb22_lay.py --tool game/research/round7/compose --parts /tmp/p27/parts_meas2 --out DIR --ids /tmp/p26/ids.json --lays L03,...`. Before deleting I rebuilt L03 this way, and it came out bit-identical (sha 429c4ed2…, rebuild_L03.log). lays.json, lays32.txt and the layouts are kept in lay32_record.
- /tmp/p32/ground4 (19.8 MB of failed KBB32 scratch) was deleted too; its code and failure proof were filed with KBB32.

## Files
kbb32r1-1-gate.tsv, -2-seams.tsv, -3-lays.tsv, -4-kbb27-compare.tsv, -5-limits.tsv (made by kbb32_tsv.py with the r1 readings, as kbb32r1_tsv.py), -6 to -9 (kbb32r1_extra.py), readings_r1.json. The code and inputs are in the code tar.
