# Rouge lite Game: R7 remedy proofs R1 and R2, knight_builder_b reading

knight_builder_b, Mon Nov 30 2026, clock read 06:15 MST (Mountain Time, `TZ=America/Boise date`). This is a working reading for Planner, not an approval. Made by code only: no generator call, no retake, no edit to any file of Planner's. Repo pulled at ed9107. Planner's compose.py sha256 97004efc... is unchanged. Everything runs on my own copy, and every change is kept as a diff.

## First line

R1 cannot be done with the tool as it is if the band, the floor inset and the inner shadow are all to keep their ordered size. The smallest change is 2 lines in Kit.frame, shown in the diff below. A data-only route exists: set parts.json slice_pt = 35 x 102 / 87 = 41.03. That draws the same frame pixels (STATED from the code: the scale is slice_pt x k / top slice). But the tool also takes the band it returns for the floor inset (x 0.3) and the inner shadow (x 0.9), so both would grow by 102/87. I did not run the data-only route (UNKNOWN by picture).

## The change (tool_kbb/kbb_compose_R1R2.diff)

- Kit.frame: `ref = e.get('band_ref_px', t)` and `s = min(sp*k/ref, W/(l+r), H/(t+b))`. Before, it was `sp*k/t`, with t the top slice.
- Kit.frame returns `ref*s/k` as the band. Before, it returned `th/k`.
- Not needed for R1: the floor tile is saved as PNG (compress_level 1), not JPEG q93. This is the same lossless change as in my rev 4 proofs.
- Control, MEASURED (log/03): my copy with no band_ref_px and the rev 4 parts redraws the rev 4 kbb-lossless panels at max pixel difference 0.

## Parts figures (log/01, log/02)

- `parts_json.py --caps button.iron=79,79 --slice panel.frame=115` was run, exit 0.
- Then I set the slices from the outer step ends I MEASURED: left 115, top 102, right 117, bottom 104. Edge runs are 1208 and 712, band_ref_px is 87 (the old top slice, so slice_pt 35 keeps its old meaning), and slice_pt is 35.
- Bottom is 104, not 100, because the inner bevel corners at the bottom are 104 tall (MEASURED on alpha). With 100, 4 rows of the bevel would lie in the run.
- KIT-PARTS 3.2 says the corners are about 108 px across (STATED), and they are now 115 and 117. That means 7 and 9 extra px of plain rail sit inside the corner blocks (MEASURED: the step ends are at 108/108 on the top corners and 115/117 on the bottom corners). One slice serves both corners of a side.

Floor px_per_pt is 2.0, a working pick, one line: parts_json wrote 2.961 for the 2274 floors. That covers the same 768 x 480 pt as K04 and so still folds. 2.0 keeps K04's painted px per screen px and covers the field.

## R1, the frame (MEASURED, meas/kbb_band_match, kbb_band_direct, kbb_panel_measure)

Drawn scale (painted px to screen px): iPad 0.8046 and computer 0.4023, the same as rev 4. The DIAG without band_ref (p7) drew at 0.6863 and 0.3431.

Band thickness, measured on the composed picture from the outer edge to the inner gold line (median of 200 lines, p10 to p90):

| picture | top | left |
|---|---|---|
| iPad rev 4 | 23 (22 to 24) | 28 (27 to 28) |
| iPad R1 and R2 | 23 / 23 / 22.5 | 28 |
| iPad DIAG, no band_ref | 20 | 24 |
| computer rev 4 | 11 (11 to 12) | 14 |
| computer R1 and R2 | 11 | 14 |
| computer DIAG | 10 | 12 |

So R1 matches rev 4 within 0.5 px, and the band is not thinner. The DIAG ratio of 0.87 matches 87/102 = 0.853 within 1 px. The opaque band by the part's alpha is 48 top and 49 left painted px x s: iPad 38.6 / 39.4 px, computer 19.3 / 19.7 px.

Same paint at the same scale, checked by shift search with no rescale (mean abs difference against the median over shifts):

- iPad top: shift 23, difference 1.37 (median 15).
- iPad left: shift 6, difference 1.36.
- Computer left: shift 6, difference 2.51.
- Computer top: shift 22, difference 3.32 (about 12 elsewhere), on a window that crosses no mirror line (log/11). My first window crossed a line and read 9.0.
- DIAG: about 47 on every rail, so no match.

Mirror lines (screen px, by geometry, then found by the finder):

| panel | top and bottom | left and right |
|---|---|---|
| iPad | 1023.5 (found 1024 / 1023) | 774.0 (found 775) |
| computer | 716.5 and 1202.5 | 396.3 and 682.7 |

Outer-edge script, by rail:

- Top and bottom: no bump near any mirror line in any R1 or R2 picture. The peaks are gone. In rev 4, both rails had peaks at every line.
- Left and right: these outlines are lumpy along their whole length, with 22 to 30 bumps on the iPad rails and 25 and 85 on the computer rails. iPad: only 1 px specks near the line. Computer: bumps fall near the lines, but no more than elsewhere on the rail. So the side rails are UNKNOWN by script.

By eye (kbb, at 4x, not blind, crops v_seams4x.png and v_more.png):

- The outer edge is flat at the lines.
- The rail face still shows a mirrored ornament centred on the iPad top and bottom lines, about 40 to 50 px wide. It is the rail's own paint near the run end, flipped.
- On the computer, a small mirrored orange mark about 20 px wide shows at each top and bottom line.
- R1 removes the corner step from the run. It does not remove the mirror itself.
- PROPOSAL, not done: start the run where the rail paint is plain. Where that is stays UNKNOWN.

## R2, the floor (MEASURED)

Each floor is drawn at 2.0 painted px per pt. Painted px to screen px: iPad 1.0 and computer 1.4286 (2.0 per pt / 1.4 css px per pt), the same as K04. Grain relative to K04 (meas/kbb_floor_grain_scale):

- Floor i is K04 enlarged x 1.4805 (correlation 0.971), so its cells draw about 1.48x larger.
- Floor ii's grain is about 1.1x K04's.

Coverage, iPad: 1137 x 711 pt against a field of 699 x 619. Computer: 1591.8 x 995.4 px against 1079 x 879. So there is no fold by geometry, and no fold note in the tool's log.

Mirror finder, all four R2 panels: no fold row or column. The best scores are 0.92 to 0.94 x the median, against 0.004 to 0.36 x at the true K04 folds, which are still found in R1_k04 at iPad row 1180 and computer row 818. UNKNOWN: the finder cannot test the 24 px next to the frame hole on every side. Geometry says no fold there.

Tone (CIELAB mean, MEASURED):

- K04: L 12.61, a 1.29, b 3.45.
- Floor i: L 12.63, a 1.29, b 3.45.
- Floor ii: L 14.85, a 2.64, b 3.33. That is lighter and redder, about 2.6 dE.

By eye, floor ii's cracks are longer and warmer.

Neither floor is stretched or tiled by the tool: one crop at 2.0 (STATED from the code path, no fold note).

## Proof 1 plates (log/08, meas/kbb_way2_R2)

- R1 does not change them. The own-run plates are the same in R2 i and R2 ii: same face, same bands.
- R2 changes the way 2 face, which is cropped from floor.iron, so I laid the plates once more (in the record tar). Outside the face and caps, the max difference from the own run is 0.
- Way 2 is still apart by measure. Its 4 to 16 px grain bands read 0.42 to 0.62, against the own run's 0.66 to 0.76.
- On the phone plate with floor i, the 1 to 4 px bands rise (1.21 and 0.99, against 1.15 and 0.75 for rev 4).
- There is no packet for these.

## Packet C (deliver/PacketC-Panels, kbb-R7-packetC.tar)

- Six panels in a seeded shuffle (random.Random(20261133)), named Panel1 to Panel6.
- Same 40 px green margin and px ruler as Packet B.
- READ-ME-FIRST and ANSWER-FORM use Packet B's wording, changed only to "Packet C", "6 pictures" and six tables.
- The two controls are the Packet B files, byte for byte (cmp).
- The key is apart in KEY-PacketC-Panels.json. It gives the mirror lines and folds in ruler px and proposes the scoring (15 px a hit, 15 to 30 a tie).
- File sizes differ between pictures. The READ-ME tells readers not to use them.

## Commands (all exit 0)

- `python3 tool_kbb/compose/compose.py <layout> --parts <parts_X> --rules layouts/kbb_rules_no_tab_standin.json --styles <repo compose>/styles.json --repo /home/user/workspace/game --format png --out out_X` (log/03 to 05).
- `meas/*.py` (log/00, 06 to 11).
