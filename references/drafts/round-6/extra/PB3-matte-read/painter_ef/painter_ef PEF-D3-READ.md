# PEF-D3-READ: Independent Difference-Only and Whole-Outline Read of HBB-EF-D3

- Clock: 2026-11-30 08:52:12 PM MST (MEASURED)
- Source checked: `r6/marks/inbox/x_hbb_EF_D3/masks/HBB-EF-D3/` (27 native PNGs) against `HBB-EF-D3-DECIDED.tsv` and painter_ef's 13 `_d2` sets.
- Receipt: PASS on all 27/27 PNGs (sha256 exact match, native size exact match against parent, mode L, values only 0 and 255, exact pixel counts match, and exact 0 px overlap for body/paint, cue/paint, body/cue on all 13 stills).
- Independent diff vs `_d2`: 2,364 mask-slot pixel flips across 32 connected patches (`P01`-`P32`) on 11 stills (`AT2-5_m2_t1` and `AT2-5_m6_t1` have 0 diff px); 2,258 unique pixels changed (`AT1-1_m4_t1` moves 100 px `body -> cue` and 6 px `cue -> paint`).
- Summary bins: 13 agreed, 0 split, 0 not judged. Every one of the 32 diff patches is agreed; zero split or cannot-tell places, so blind tie packet `PEF-D3-T` is skipped.
- Whole-outline audit: 11/13 stills have clean full contours; 2 stills (`AT93-1_m6_t2` and `AT2-5_m3_t1`) have unflagged body-matte concavities inherited from `_d2` far away from `paint_fp` (noted below so root can decide whether to leave as-is for paint or close the body contour).

## Per-Still Whole-Outline Check and Bin

- AT93-1_m6_t2 (bin: agreed; 5 diff patches, 279 mask-slot px): Unflagged whole-outline body concavity: ~650 px brown mane wedge [675,315,735,360] outside body_matte_d3 (far from paint_fp; neither body nor paint).
- AT1-1_m1_t1 (bin: agreed; 3 diff patches, 142 mask-slot px): Whole outline clean; nothing stands against _d3 (1-px isolated speck at [549,579,550,580] negligible).
- AT1-1_m2_t1 (bin: agreed; 1 diff patches, 105 mask-slot px): Whole outline clean; nothing stands against _d3.
- AT1-1_m3_t1 (bin: agreed; 2 diff patches, 111 mask-slot px): Whole outline clean; nothing stands against _d3.
- AT1-1_m4_t1 (bin: agreed; 8 diff patches, 502 mask-slot px): Whole outline clean; body, staying_cue, and paint_fp cleanly separated (2-px speck at [517,436,518,438] negligible).
- AT1-1_m5_t1 (bin: agreed; 2 diff patches, 116 mask-slot px): Whole outline clean; nothing stands against _d3.
- AT1-1_m6_t1 (bin: agreed; 5 diff patches, 616 mask-slot px): Whole outline clean; scalloped knee-rim restored, nothing stands against _d3.
- AT2-5_m1_t1 (bin: agreed; 1 diff patches, 34 mask-slot px): Whole outline clean; full fox and both airborne coins intact (4-px speck at [964,554,966,557] negligible).
- AT2-5_m2_t1 (bin: agreed; 0 diff patches, 0 mask-slot px): Whole outline clean (0 diff vs _d2); nothing stands against _d3.
- AT2-5_m3_t1 (bin: agreed; 2 diff patches, 24 mask-slot px): Unflagged whole-outline body concavity: ~1,500 px light-brown middle of fox bushy tail [999,385,1095,429] (plus 45-px fur island [1038,402,1049,409]) outside body_matte_d3 (far from paint_fp; neither body nor paint).
- AT2-5_m4_t1 (bin: agreed; 2 diff patches, 306 mask-slot px): Whole outline clean; loose pebble removed, full fox and coins intact.
- AT2-5_m5_t1 (bin: agreed; 1 diff patches, 129 mask-slot px): Whole outline clean; heel shadow spur removed (3 tiny 3-13 px residue specks in [1231,616,1249,627] all <=2 px thick and <20 px).
- AT2-5_m6_t1 (bin: agreed; 0 diff patches, 0 mask-slot px): Whole outline clean (0 diff vs _d2); nothing stands against _d3.

## Patch-by-Patch 200% Read (P01-P32)

| Patch | Still | Mask | Dir | Px | Box | Verdict | Reason |
|---|---|---|---|---:|---|---|---|
| P01 | AT93-1_m6_t2 | body | removed | 69 | [499, 576, 513, 585] | agree | Cast-shadow floor spur behind rear boot heel removed from body (Pick 135). |
| P02 | AT93-1_m6_t2 | paint | removed | 79 | [838, 595, 857, 625] | agree | 1-3 px mixed cleaver-edge rim cut from paint as safe edge hold; no ground mark left. |
| P03 | AT93-1_m6_t2 | paint | removed | 106 | [765, 605, 802, 623] | agree | 1-3 px mixed cleaver-blade underside cut from paint as safe edge hold; no ground mark left. |
| P04 | AT93-1_m6_t2 | paint | removed | 11 | [803, 622, 811, 627] | agree | 1-2 px mixed cleaver-edge rim cut from paint as safe edge hold. |
| P05 | AT93-1_m6_t2 | paint | removed | 14 | [827, 630, 832, 634] | agree | 1-2 px mixed cleaver-tip rim cut from paint as safe edge hold. |
| P06 | AT1-1_m1_t1 | body | removed | 63 | [544, 579, 554, 588] | agree | Cast-shadow floor lobe behind rear boot heel removed from body (Pick 135). |
| P07 | AT1-1_m1_t1 | paint | removed | 71 | [748, 605, 774, 617] | agree | 1-3 px mixed dark toe-outsole vs white cone rim cut from paint as safe edge hold. |
| P08 | AT1-1_m1_t1 | paint | removed | 8 | [740, 613, 744, 616] | agree | 1-2 px mixed dark sole vs shadow edge cut from paint as safe edge hold. |
| P09 | AT1-1_m2_t1 | paint | removed | 105 | [740, 602, 775, 619] | agree | 1-3 px mixed toe outsole vs white cone rim cut from paint as safe edge hold. |
| P10 | AT1-1_m3_t1 | body | removed | 84 | [540, 578, 551, 588] | agree | Cast-shadow floor lobe behind rear boot heel removed from body (Pick 135). |
| P11 | AT1-1_m3_t1 | paint | removed | 27 | [756, 607, 767, 613] | agree | 1-2 px mixed leading toe edge vs bright cone rim cut from paint as safe edge hold. |
| P12 | AT1-1_m4_t1 | body | removed | 100 | [498, 422, 517, 439] | agree | Airborne white slash-arc piece removed from body and moved to staying_cue (see P18). |
| P13 | AT1-1_m4_t1 | body | removed | 38 | [541, 579, 548, 587] | agree | Cast-shadow floor lobe behind rear boot heel removed from body (Pick 135). |
| P14 | AT1-1_m4_t1 | paint | added | 6 | [844, 515, 848, 517] | agree | 6 strong crimson old-cone rim px moved out of staying_cue into paint_fp (see P19). |
| P15 | AT1-1_m4_t1 | paint | removed | 2 | [995, 462, 997, 463] | agree | 2 px mixed staying-arc vs cone rim cut from paint as safe edge hold. |
| P16 | AT1-1_m4_t1 | paint | removed | 1 | [1011, 467, 1012, 468] | agree | 1 px mixed staying-arc vs cone rim cut from paint as safe edge hold. |
| P17 | AT1-1_m4_t1 | paint | removed | 249 | [931, 469, 1011, 508] | agree | 1-3 px outer edge of staying white slash arc cut from paint so paint will not eat the staying arc. |
| P18 | AT1-1_m4_t1 | cue | added | 100 | [498, 422, 517, 439] | agree | Airborne white slash-arc piece added to staying_cue (paired with P12). |
| P19 | AT1-1_m4_t1 | cue | removed | 6 | [844, 515, 848, 517] | agree | 6 strong crimson old-cone rim px removed from staying_cue (paired with P14). |
| P20 | AT1-1_m5_t1 | body | removed | 65 | [502, 577, 515, 586] | agree | Cast-shadow floor lobe behind rear boot heel removed from body (Pick 135). |
| P21 | AT1-1_m5_t1 | paint | removed | 51 | [908, 500, 918, 518] | agree | 1-3 px mixed cleaver-blade edge against dirt cut from paint as safe edge hold. |
| P22 | AT1-1_m6_t1 | body | added | 566 | [455, 494, 480, 542] | agree | Scalloped brown fur knee-rim of warrior armor restored into body_matte. |
| P23 | AT1-1_m6_t1 | paint | removed | 34 | [760, 596, 769, 608] | agree | 1-2 px mixed front boot toe rim cut from paint as safe edge hold. |
| P24 | AT1-1_m6_t1 | paint | removed | 1 | [758, 608, 759, 609] | agree | 1 px mixed front boot sole edge cut from paint as safe edge hold. |
| P25 | AT1-1_m6_t1 | paint | removed | 5 | [752, 609, 757, 611] | agree | 1-2 px mixed front boot sole edge cut from paint as safe edge hold. |
| P26 | AT1-1_m6_t1 | paint | removed | 10 | [734, 612, 739, 614] | agree | 1-2 px mixed front boot sole edge cut from paint as safe edge hold. |
| P27 | AT2-5_m1_t1 | body | removed | 34 | [965, 554, 975, 560] | agree | Small cast-shadow floor spur under heel arch removed from body (Pick 135). |
| P28 | AT2-5_m3_t1 | paint | removed | 16 | [954, 541, 957, 550] | agree | 1-2 px mixed boot toe edge against crimson/white border cut from paint as safe edge hold. |
| P29 | AT2-5_m3_t1 | paint | removed | 8 | [965, 560, 973, 564] | agree | 1-2 px mixed boot sole edge against lane border cut from paint as safe edge hold. |
| P30 | AT2-5_m4_t1 | body | removed | 102 | [1353, 428, 1367, 439] | agree | Loose ground pebble well outside fox body removed from body_matte. |
| P31 | AT2-5_m4_t1 | paint | removed | 204 | [748, 425, 777, 482] | agree | 2-3 px mixed boot toe/outsole ink against crimson lane cut from paint as safe edge hold. |
| P32 | AT2-5_m5_t1 | body | removed | 129 | [1230, 617, 1252, 627] | agree | Cast-shadow floor spur behind rear boot heel removed from body (Pick 135). |
