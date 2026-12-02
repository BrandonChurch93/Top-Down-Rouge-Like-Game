C1 Knight on the Marks (LR222 e) - horse_builder_a - 2026-11-30 01:08 MT
Plate: Rouge lite Game - Round 6 Plate Knight on the Marks - 2086x8860.webp (by code, no generator call; 1:1 game size, 96.4 px per L, rig 91 px tall).
15 danger marks (FX6-1..9, FX8-1..6 of mark_paint.py; FX9-6 left out: HUD chevron, not on the ground) x on/in x LA1/LA2/LA8 x KN1-1/MO14-2 = 180 cells.
Proof of the measure (LR229 point 1), MEASURED: must-fail = MO14-2 on FX6-7 core, LA1, edge and shadow OFF: p10 2.676 -> FAIL (correct).
  Must-pass = dummy by code, MO14-2 on flat #808080, edge on: p10 4.629 -> PASS (correct). Same core cell edge ON: 4.076.
Result MEASURED: 166 of 180 pass at the worst of 9 floor patches; 14 fail, all on LA8 (dark edge only under LR113). See fail_diagnostic.json:
  96-100% of the low contour on 8 of the 14 (the rim cells and FX6-4, FX8-4 drake) lies next to the mark's dark rim stroke; 0-5% is on red rig colour (cape not the cause, crude red test).
  The same 14 cells read 4.09-5.88 with the LR113 light companion on (diagnostic only, nothing changed).
Tolerance per cell: 1 px mark shift x, 1 px y, INTER_LINEAR rig resize; ties (|worst-3| <= tol) flagged in the CSV (11 cells).
Blind sheet: C1_blind_page01-12.png, 225 cells (180 plate + 45 outside), seed 20261130, questions C1_blind_QUESTIONS.txt. Key is in a separate tar.
Working picks (author's): KN1-1 anchor frac .49 (MEASURED hoof midpoint); MO14-2 .53 (STATED in mount_proof); on = 3 px inside the mask edge (middle of the 6 px rim);
  out = 0.40 L beyond; stage 1. Narrow lines (FX6-1, FX8-5, FX8-6, 0.22 L) cannot hold the shadow wholly inside: in = centre line, depth 11 px.
Scripts: C1_knight_marks.py (cells), C1_assemble.py (proof, plate, sheet, key), C1_diag.py (fail diagnostic).
