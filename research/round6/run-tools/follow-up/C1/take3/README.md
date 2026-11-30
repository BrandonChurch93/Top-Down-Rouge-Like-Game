# C1 take 3: the knight on the marks, marks at card size

This file is take 3. RULINGS-4 (Q2 point 3) calls it "take 2": the new take that lays every mark at the smallest size an attack card gives it. Takes 1 (r6/c1out) and 2 (r6/c1t2) stay as they are; neither is replaced.

- Made by code; no generator call. `r6/code/C1_t3_marks.py` lays the marks at card size: it swaps in its own fixture and leaves `mark_paint.py` unedited. `r6/code/C1_t3_assemble.py` builds the proof, plate, blind pages and key. Run: `C1_LIGHT=all C1_OUT=r6/c1t3 python3 r6/code/C1_t3_marks.py && C1_LIGHT=all C1_OUT=r6/c1t3 python3 r6/code/C1_t3_assemble.py`.
- Sizes: C1_t3_SIZES.md gives, for every mark, the card, the card's line, and the size in L and px.
- The light companion is on for the rider on every land (RULINGS-4 Q2 point 4), with mount_proof DARK #141516 and LIGHT #E7E6E1.
- Centre (G23): the ground pivot, the middle of the contact shadow. mount_proof.pose centres the 0.75 x 0.24 L shadow on it. Keys are by code: in = the mark's deepest point; on = 3 px inside the mark's edge; out = 0.40 L outside the edge.
- Proof first (MEASURED, proof.json). Must fail: the FX6-7 core on LA1 with the rider edge and shadow off reads p10 2.874, FAIL. Must pass: the dummy on plain #808080 reads 4.629, PASS. The same must-fail cell with the edge on reads 4.108.
- Line (1), MEASURED: 180 of 180 plate cells read 3.0 to 1 or more at the worst of 9 floor patches. The lowest is 3.976 (FX6-5 on LA8). All 225 cells, including the 45 outside cells, are at 3.976 or more. The largest tolerance shift (1 px moves and the other resize filter) is 0.664, on one outside cell.
- Blind sheet: 225 cells (180 plate + 45 outside), shuffled with seed 20261201, 12 pages, two-word question (C1_blind_QUESTIONS.txt). The key goes to root only.
- Hiding, MEASURED: the key records mark_px and mark_px_visible, the mark pixels in the cell not under the rider. The lowest are cell 61 (FX6-1 outside), 39, 81, 105 and 137 (FX8-1 Cone).

## Score (MEASURED, C1_t3_scored.json, by r6/code/C1_t3_score.py)
- Valid readers: knight_builder_b, look_developer_a, painter_ab. Each said what it knew of C1 before answering; none had read a C1 sheet.
- painter_ef's reading is void under line (3). It read control cell 185 (FX6-1, deep inside) as "clear", and it also read 32 north-rim cells as "clear". painter_ab sat in its place (root's rule: painter_ab is a reader who has never read C1). The void reading is kept in readings/void/.
- Line (1): PASS, 180/180, lowest 3.976.
- Line (3): PASS. No valid reader got a control cell wrong (45 outside cells, plus the deep-inside cells).
- Line (2): MISS on 7 cells: 23, 78, 88, 113, 177, 195 and 200. All seven are rim cells keyed "in danger" that readers called "clear". Two of the three readers missed 23, 78, 88, 177 and 200; all three missed 113 and 195. The picture is misses/C1_t3_line2_misses.png.
- All three readers were right on 206/225 cells.
- Hiding: on 17 cells, less than half the mark shows beside the rider. The threshold is the author's working pick. See misses/C1_t3_hidden_under_rider.png and hidden.json. The worst are 61 (FX6-1 outside, 9%), 39 (FX8-1, 24%), 81 (FX8-1 outside, 28%), and 105 and 137 (FX8-1, 32%). For Planner, as a fault of the mark.
