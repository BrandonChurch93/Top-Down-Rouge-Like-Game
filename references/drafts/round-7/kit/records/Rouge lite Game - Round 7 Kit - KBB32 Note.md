# KBB32: the corner joins of the KBB27 lays, read again on corrected lays

Rouge lite Game. knight_builder_b. Times are from the clock in Mountain Time (America/Boise, MST). Each claim is labelled MEASURED, STATED or UNKNOWN. There are no pictures in this filing.

## What was run

- STATED: 74 lays in all, all laid with the fixed whole-pt lay script `/tmp/p25/kbb22_lay.py` (sha256 04969f2b…), compose.py 97004efc…, and parts `/tmp/p27/parts_meas2` (parts.json 4f4c4694…). 32 were laid in KBB31 (`/tmp/p31/lay32`). The other 42 were laid for KBB32 (`/tmp/p32/lay42`). None is missing. The 74 include the 8 KBB27 lays (L09, L10, L29, L30, L34, L35, L44, L45), so every lay is read.
- STATED: the spec `kbb32-spec.md` (sha256 5ad19ff682dbdbf6e4914c03eb5882a60f2a4e31e3e634daf0d6065865eacb41) was written at 17:20:18 MST, before any seam was read. The reading code asserts its sha. It sets out the lines, tolerances and tie bands: KBB28 v1 geometry (E_P, E_T; A = 1.0 px) and colour E_C (A_C = 12 of 255), both unchanged and with no retune. A reading passes if it is at most q75 or below A/2, faults if it is above q95 and at least A, and is otherwise a tie, which is not judged.
- MEASURED: the under-layers for the 70 aligned lays were laid by the tool with clear parts (`/tmp/p28/parts_under`), 63 of them new and finished at 17:24:59 MST. For the 8 KBB27 lays the KBB28 unders were reused, because their boxes are identical. One reuse was checked directly: the new and old L09 under have the same box_pt and picture_px, and the pixels are equal (max diff 0).
- MEASURED: the reading ran from 17:25:06 to 17:28:48 MST, and its output is `readings_kbb32.json`.
- MEASURED: free disk space was 306,446,336 B before the unders and 260,472,832 B at the end, so the 250 MB line was never crossed. A watcher was set to stop the run at 255 MB, and it did not have to.

## 1. Alignment gate (kbb32-1-gate.tsv)

- MEASURED: 70 of the 74 lays align at (0, 0) on all four corners. Across those 70, the worst best is 0.0 and the least separation is 5.988 of 255. The rule was best ≤ 3.0 and separation ≥ 4.0, searched over ±4 px.
- MEASURED: 4 lays are "not judged (record not proved)" and were not read. All four are computer-shape lays.
  - L63 field.text: the tl and bl corners read (0, 0), but tr and br have fewer than 20 opaque px, so the four corners cannot be shown to agree.
  - L67 ribbon.caption, L73 plate.row and L74 plate.row: no corner has 20 opaque px. The aligner (unchanged, 58e7d3d5…) raises a ValueError on these; the gate wrapper catches it and bins the lay as not judged.

## 2–3. Bins (kbb32-2-seams.tsv, kbb32-3-lays.tsv)

The 70 aligned lays have 560 seams.

| bin | seams (E_P, E_T, E_C) | seams, geometry only |
|---|---|---|
| passed | 264 | 313 |
| fault | 136 | 129 |
| not judged, tie (inside a line's spread) | 56 | 14 |
| not judged, fewer than 30 ordinary places | 104 | 104 |

- MEASURED: the table above. Tie readings by line: E_C 71, E_T 23, E_P 5. Of the 136 seam faults, 7 come from E_C alone.
- MEASURED, per lay (74): 12 passed, 22 fault, 36 not judged, and 4 not judged (record not proved).
- MEASURED: the passed lays are L05–L08 (panel.parchment.frame), L15–L17 (card.frame.gold), L29 and L32 (card.frame.cosmetic.2), and L34–L36 (card.frame.cosmetic.3).
- MEASURED: the fault lays are L01, L02 (panel.frame), L09, L10, L12, L13 (card.frame.default), L21 (card.frame.evolved), and every lay of card.frame.cosmetic.1 (L24–L28), cosmetic.4 (L39–L43) and cosmetic.6 (L49–L53).
- MEASURED: on cosmetic.1, .4 and .6, all 8 seams of every lay fault, with E_P from 4.13 to 11.77 px on L24. These three parts have slice 29 px; cosmetic.2, .3 and .5 have slice 90 px.
- UNKNOWN: why those three parts fault. One possibility is corner art running past the 29 px slice. I have not tested it, and it is not a finding.
- MEASURED: the fewer-than-30-places bins fall on thin or large-scale lays. All 8 seams are short on L23, L33, L38 and L48, which are computer-shape cards. The side seams are short on tooltip, field.text, ribbon.caption and plate.row. L19 has 4 seams with 16 places.

## The 8 KBB27 lays and the two old ties (kbb32-4-kbb27-compare.tsv)

- MEASURED: on all 64 seams, E_P, E_T and E_C on the corrected lays equal the KBB28 numbers exactly. The KBB27 boxes were already whole pt.
- MEASURED: the geometry-only bins are unchanged at 62 passed / 0 fault / 2 ties.
- MEASURED: with E_C added, the 64 seams read 43 passed, 3 fault and 18 not judged. The 3 faults are E_C faults: L09 top-left (16.36), L10 top-left (16.82) and L10 left-top (12.61). The 18 not judged are E_C ties, apart from the L30 tie below.
- MEASURED, per lay with E_C: 3 passed (L29, L34, L35), 2 fault (L09, L10) and 3 not judged (L30, L44, L45).
- MEASURED: L30 top-right is still a tie. E_P 0.35 passes, E_T 0.54 px is a tie, and E_C 1.2 passes, so the seam is not judged (tie: E_T).
- MEASURED: L45 bottom-right is still a tie and now ties on two lines. E_P 0.40 passes, E_T 0.54 px is a tie, and E_C 9.05 is a tie, so the seam is not judged (tie: E_T, E_C).
- STATED: under DIRECTION-0038, both old ties go to three blind readers. Neither is resolved by this reading.

## 4. Limits (kbb32-5-limits.tsv)

The lays cover the following parts, shapes and sizes in pt (MEASURED):

| part | shapes and sizes |
|---|---|
| panel.frame | upright_phone 361×758, sideways_phone 734×357, ipad 720×640, computer 1100×900 |
| panel.parchment.frame | upright_phone 361×300, sideways_phone 380×300, ipad 420×520, computer 520×640 |
| card.frame.default | upright_phone 361×112 and 361×140, sideways_phone 250×300, ipad 300×480, computer 340×520 |
| card.frame.cosmetic.1–.6 | the same five sizes as card.frame.default (5 lays each) |
| card.frame.dark | upright_phone 96×96 only |
| card.frame.gold | upright_phone 361×96 and 361×160, sideways_phone 400×120, ipad 520×200, computer 640×220 |
| card.frame.evolved | upright_phone 300×360, sideways_phone 240×280, ipad 340×440, computer 380×480 |
| tooltip | upright_phone, ipad and computer, two heights each; no sideways_phone lay |
| field.text | one lay on each of the four shapes, 52 pt tall (computer 73) |
| ribbon.caption | one lay on each of the four shapes, 36 pt tall (computer 50) |
| plate.row | 7 lays across the four shapes |

- MEASURED: no lay of field.text, ribbon.caption or plate.row on the computer shape is read, because L63, L67, L73 and L74 fail the gate.
- MEASURED: 5 of the 21 parts with kind "frame" in parts.json have no lay at all: bar.boss.dread, button.iconbox, frame.ready, slot and well.art.
- STATED, carried from KBB31: E_C was proved as written only on its three fixed bases, L09, L36 and L44. The +36 plant was tested on L44 only. The fault side was untested on L09, where only R −3 could be planted. The +36 plant was untested on L36.
- STATED: every E_C reading on any other part or size lies outside that proof. That includes the E_C faults on L09 and L10, which sit on card.frame.default, the part whose fault side was untested.
- STATED: the geometry line is KBB28 v1 as written and proved there. I did not re-prove it here.
- STATED: these are counts and readings. None of them approves a piece or a look.

## Files

These are in `/tmp/p32/out`, plus the code tar.

- kbb32-note.md (this file)
- kbb32-spec.md
- kbb32-1-gate.tsv (74 rows)
- kbb32-2-seams.tsv (564 rows: 560 seams and 4 rows for the not-proved lays)
- kbb32-3-lays.tsv (74 rows)
- kbb32-4-kbb27-compare.tsv (64 rows)
- kbb32-5-limits.tsv (21 rows)
