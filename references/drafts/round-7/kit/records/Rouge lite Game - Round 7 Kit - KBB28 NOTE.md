# Rouge lite Game: KBB28 corner-join check (a proposal; it judges nothing until Planner accepts it)

knight_builder_b, Mon Nov 30 2026, 15:51 MST (from the clock). I pushed nothing and did not touch game/ or references/approved/.

## What it reads
- Fault, in one line: across a seam where a corner slice meets a run slice, the band's edge lines (outer and inner) step by E_P px, or its thickness steps by E_T px, by more than the painting itself steps at that seam. Colour (E_C, of 255) is read too, but it did not prove out (see below). STATED.
- Seams: the 8 corner seams of a nine-slice lay: top-left, top-right, bottom-left, bottom-right, left-top, left-bottom, right-top, right-bottom. STATED.
- Method: two 3 px windows sit either side of the seam with a 1 px gap. Each window gives an across-profile of median L*, which is laid on the painting's own seam by a shift and a stretch, so the band's lines are read as one pattern. MEASURED in code.
- The painting's own seam is the corner box and the next 6 px of run, drawn from the painted part in one piece at scale s with LANCZOS, the way compose.py draws a corner. It is laid over an under-layer: the same lay, from the same tool, with the frame part made clear. MEASURED in code.
- That reference matches the tool's cosmetic corners within 1 of 255. The default corner differs by up to 118 of 255, from the tool's plate_shadow effect, which is common to both sides and mostly cancels. MEASURED.
- Tolerance comes from the same rail: the step across 2 px at ordinary run places, every 2 px and more than 30 px from any join, giving q75 and q95. MEASURED.
- A reading passes if it is at or under q75, or under A/2. It is a fault if it is over q95 and at or over A. Anything between is a tie, which goes to three blind readers. A = 1.0 px for P and T, 12 of 255 for C. STATED.
- In practice q95 is well under 1 px, so the geometry band is: under 0.5 px passes, 0.5 to 1.0 px is a tie, 1.0 px or more is a fault. MEASURED.
- Not judged: a run join within 12 px of the seam, fewer than 30 ordinary places, or a profile range under 10 L*. None of these came up. MEASURED.

## Proof on planted controls (one run, rule frozen; 2 base lays × 7 controls × 8 seams = 112 seams)
- The bases are L09 (default, c 48, band scale 0.6875) and L44 (cosmetic.5, c 97, 0.278). Faults were planted on the top-left corner only. STATED.
- The controls: the tool lay as laid; a δ0 recomposite; the corner cut 8 and 24 px short and long; and the top-run strip shifted 2 px across. STATED.
- Geometry (P and T) held on 110 of 112 seams, with 0 broke. MEASURED.
- No must-pass seam read a fault: on must-pass seams E_P was at most 0.38 px and E_T at most 0.49 px. MEASURED.
- Every planted fault read a fault except L09 short8, which read a tie on both seams (E_P 0.52 and 0.63 px). An 8 px short cut on the default corner moves its lines only about 0.5 px at the seam window (MEASURED); my reading of why is that the corner piece is clipped to its box (STATED).
- The weakest faults that were caught: the 2 px shift read E_P 1.87 px (L09) and 2.13 px (L44), and L44 short8 and long8 read 2.2 to 3.4 px. MEASURED.
- Colour (C) did not hold. On root's must-pass lay, L09 as laid, the top-left seam reads a fault (16.4 of 255), and 57 of 92 must-pass seams read a tie. So colour does not judge. MEASURED.
- I do not know whether L09's top-left colour step is real or a fault of the measure (UNKNOWN). The tool's run next to a corner is centre-cropped from the mirrored repeat, not the painted px next to it, so a texture or tone change there is possible. STATED.
- I will not retune colour on these same controls. A colour tolerance would need fresh controls, on Planner's word. STATED.
- The δ0 recomposite is a clean planting check on L44 only: its readings equal the tool lay's to within 0.08 of 255. On L09 my redraw drops the frame's shadow, which adds 8 to 14 of 255 to C at the top-left seams but leaves P and T within 0.5 px. MEASURED.

## The four KBB27 frames (8 lays, both ends; geometry only)
| Lay(s) | Part, band scale | Passed | Fault | Not judged |
|---|---|---|---|---|
| L09, L10 | default 0.6875 (4 run joins) | 16 | 0 | 0 |
| L29, L30 | cosmetic.2 0.300 | 15 | 0 | 1 (L30 top-right, E_T 0.54 px tie) |
| L34, L35 | cosmetic.3 0.303 | 16 | 0 | 0 |
| L44, L45 | cosmetic.5 0.278 | 15 | 0 | 1 (L45 bottom-right, E_T 0.54 px tie) |

All MEASURED. Across the 64 seams, E_P is at most 0.40 px and E_T at most 0.54 px. The colour numbers would read 44 pass, 17 tie and 3 fault; the faults are L09 top-left 16.4, L10 top-left 16.8 and L10 left-top 12.6. Each is binned "not judged (colour reading not proved)".

## Plain disclosures
- Before the control run I changed the measure three times: single edge peaks became pattern registration; then I compared each side with the painting instead of corner with run; then the reference was laid on the under-layer instead of on the lay. STATED.
- I checked those versions on these same 8 lays, because the first two gave jittery and unstable readings. The rule (A values and the q75/q95 bins) was set before any reading and never changed. Judge the proof with that in mind. STATED.
- E_T moves in 0.054 px steps (the stretch grid is 0.002 × depth). MEASURED.
- No lay here goes in a packet or to a reader, and no red heart vial is in any picture. Packet L stays unseated. STATED.
- To remake the under-layer: copy the parts dir, replace the 4 frame files with clear pictures of the same size, then run kbb22_lay.py at --batch 2 with --ids for the 8 lays. STATED.
