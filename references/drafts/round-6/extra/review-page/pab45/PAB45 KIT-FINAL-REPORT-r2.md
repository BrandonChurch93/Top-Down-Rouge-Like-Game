# Kit, revision 3.2: final report, draft r2 (for Project Planner)

painter_ab, PAB45 A, clock Mon Nov 30 19:21:43 MST 2026 (America/Boise). Built by r6/kit/out/pab45/build_kit_report_r2.py from the PAB37 draft, which is kept unchanged. This counts records and nothing more; every look is Brandon's call. Where two records disagree, both are shown and neither is chosen; "wins" below is always knight_builder_a's statement in the named row, not painter_ab's judgement.

## Sources

- STATED: r6/kit/out/pab37/KIT-FINAL-REPORT-draft.tsv (sha256 a6722238...), PAB37, clock 4:04 PM MT. Its cells carry their own sources (repo text at HEAD 0edb751, read with git by painter_ab then; root STATED HEAD is still 0edb751 at 6:47 PM MT). Not read again: no Git now.
- STATED: r6/kit/inbox/x_kba_FINAL_check/KBA-FINAL-CHECK.tsv (sha256 d53a03fc..., knight_builder_a, 46 rows).
- STATED (MEASURED by knight_builder_b): r6/kit/inbox/x_kbb_KBB32r1_KBB33/ (kbb-to-root-KBB32r1.tar.xz 0423333b..., kbb-to-root-KBB33.tar.xz bfd8f73a...), unpacked to /dev/shm/pab45/kbb.
- STATED: r6/pp/in/repo_d72b5aec/RULINGS-G2.md (sha256 6fed5809...), last section G2R-4 (6:00 PM MT; a PROPOSAL of the lead, Brandon's to overturn).
- "Fault as on its tile": the kit's filed fault words (kit_parts_status.tsv, through the draft). The round 6 page data (data6.b18c, bb162691) has no K tile (MEASURED: 0 tiles with an id starting K), so no other tile wording was found.

## Three bins, never added together (MEASURED from the rows)

- R2 passed: 42 piece rows.
- R2 fault: 31 piece rows.
- R2 not judged: 14 piece rows.
- STATED, KBA-FINAL-CHECK.tsv row 2: the filed R2 count is 42 passed, 31 fault, 14 not judged, including B ii. Both shown.
- Compose-lay bins of knight_builder_b (composed screens, not kit pieces) are shown per picture and are not added to these.

## G2R-4: cells being read again

Project Planner's G2R-4 changes the slices of six frames (ruled (4)): panel.frame, card.frame.default, card.frame.gold, card.frame.cosmetic.1, .4 and .6. Every bin of those six is marked "being read again (G2R-4)" below; knight_builder_a and knight_builder_b are reading them (STATED, root 7:16 PM MT).

Two points need root:

- Which of these bins rest on a join test cut at the corner number is STATED only for panel.frame ("The joins failed the phone-size test"), and G2R-4 (b) itself calls even that UNKNOWN. For the other five it is UNKNOWN. painter_ab marked all six by G2R-4's list, not by a reading.
- The compose numbers .1, .4 and .6 are read as the filed frame_1, frame_4 and frame_6, as G2R-4 (a) quotes their filed words. KBA-FINAL-CHECK row 35 says filed frame_3 and frame_4 are auto-file frame_4 and frame_3, so the numbering is open, both shown.

| picture | cell being read again |
|---|---|
| K01 | panel.frame.frame.webp (R2 fault): being read again (G2R-4) |
| K06 | card.frame.default.frame.webp (R2 not judged): being read again (G2R-4) |
| K07 | card.frame.gold.frame.webp (R2 fault): being read again (G2R-4) |
| K21 | card.frame.cosmetic.frame_1.webp (R2 not judged): being read again (G2R-4) |
| K22 | card.frame.cosmetic.frame_4.webp (R2 fault): being read again (G2R-4) |
| K23 | card.frame.cosmetic.frame_6.webp (R2 fault): being read again (G2R-4) |

## One row per picture

Short form; every cell, with its file and row, is in KIT-FINAL-REPORT-r2.tsv.

| picture | tries | take shown | passed / fault / not judged (R2) | fault as on its tile | KBA-FINAL-CHECK rows | G2R-4 | what the done condition still needs |
|---|---|---|---|---|---|---|---|
| K01 | STATED: 3 take(s) in order on the sheets; fault lines: 3 take(s) on the sheets, standing t3 (2 or more tries made: LR229 allows no third try the same way); knight_builder_a on the tries: see KBA-FINAL-CHECK.tsv row(s) 3 (column "What the held record says") | STATED: t3 | 0 / 1 / 0 | panel.frame:frame: The joins failed the phone-size test. | 3 | yes | the G2R-4 reading of panel.frame.frame.webp; kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K02A | STATED: 1 take(s) in order on the sheets | STATED: t1 | 1 / 0 / 0 | none | - | - | kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K02B | STATED: 2 take(s) in order on the sheets; fault lines: 2 take(s) on the sheets, standing t1 (2 or more tries made: LR229 allows no third try the same way); 2 take(s) on the sheets, standing t2 (2 or more tries made: LR229 allows no third try the same way); knight_builder_a on the tries: see KBA-FINAL-CHECK.tsv row(s) 4, 5 (column "What the held record says") | STATED: t1, t2 | 0 / 2 / 1 | divider:divider: The centre diamond interrupts the plain run.; tooltip:pointer: The pointer outline tripped the letter check. | 4, 5 | - | 1 piece(s) in R2 not judged (tooltip.plate.webp): neither passed nor shown with its fault yet; kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K03A | STATED: 1 take(s) in order on the sheets | STATED: t1 | 0 / 0 / 1 | none | 6 | - | 1 piece(s) in R2 not judged (section.strip.iron.webp): neither passed nor shown with its fault yet; kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K03B | STATED: 1 take(s) in order on the sheets; fault lines: 1 take(s) on the sheets, standing t1 (1 try made: under LR229 a second try the same way is still open (UNKNOWN whether one is ordered) | STATED: t1 | 2 / 0 / 0 | node.badge:badge: (no words in revision 2; STATED, four-reader file, proposal (no bin has moved yet): A, B and D fail on the gold face instead of dark iron.) | - | - | kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K03C | STATED: 1 take(s) in order on the sheets; knight_builder_a on the tries: see KBA-FINAL-CHECK.tsv row(s) 7 (column "What the held record says") | STATED: t1 | 1 / 0 / 0 | none | 7 | - | kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K03D | STATED: 1 take(s) in order on the sheets; fault lines: 1 take(s) on the sheets, standing t1 (1 try made: under LR229 a second try the same way is still open (UNKNOWN whether one is ordered) | STATED: t1 | 1 / 0 / 0 | bar.boss.notch:notch: (no words in revision 2; STATED, four-reader file, proposal (no bin has moved yet): A and B fail on rounded bulbs instead of pointed tips; D is unsure.) | - | - | kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K04 | STATED: 5 take(s) in order on the sheets; knight_builder_a on the tries: see KBA-FINAL-CHECK.tsv row(s) 8 (column "What the held record says") | STATED: t1, t1 (enlarged by the picture model) | 2 / 0 / 0 | none | 8 | - | KBA-FINAL-CHECK row(s) 8 left open, both shown; kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K05 | STATED: 1 take(s) in order on the sheets | STATED: t1 | 1 / 0 / 0 | none | 9 | - | kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K06 | STATED: 2 take(s) in order on the sheets; fault lines: 2 take(s) on the sheets, standing t2 (2 or more tries made: LR229 allows no third try the same way); knight_builder_a on the tries: see KBA-FINAL-CHECK.tsv row(s) 11 (column "What the held record says") | STATED: t1, t2 | 0 / 1 / 1 | panel.parchment.frame:frame: The left inside edge shifts too much. | 10, 11 | yes | 1 piece(s) in R2 not judged (card.frame.default.frame.webp): neither passed nor shown with its fault yet; the G2R-4 reading of card.frame.default.frame.webp; KBA-FINAL-CHECK row(s) 10 left open, both shown; kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K07 | STATED: 2 take(s) in order on the sheets; fault lines: 2 take(s) on the sheets, standing t2 (2 or more tries made: LR229 allows no third try the same way); knight_builder_a on the tries: see KBA-FINAL-CHECK.tsv row(s) 12 (column "What the held record says") | STATED: t1, t2 | 0 / 1 / 1 | card.frame.gold:frame: Laid long, painted specks repeat along its top rail. | 12, 13 | yes | 1 piece(s) in R2 not judged (card.frame.dark.frame.webp): neither passed nor shown with its fault yet; the G2R-4 reading of card.frame.gold.frame.webp; kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K08 | STATED: 2 take(s) in order on the sheets; fault lines: 2 take(s) on the sheets, standing t2 (2 or more tries made: LR229 allows no third try the same way) | STATED: t1, t2 | 2 / 4 / 0 | bar.boss.track:track: Tone varies along the bar; the joins fail.; scroll:track: The two ends differ too much in tone. / KG19: outline overlap 0.733.; scroll:thumb: The ends differ in tone and show extra marks. / KG19: outline overlap 0.479.; bar.xp.track:track: Tone varies along the bar; the joins fail. | 14, 15 | - | kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K09 | STATED: 2 take(s) in order on the sheets; fault lines: 2 take(s) on the sheets, standing t2 (2 or more tries made: LR229 allows no third try the same way); knight_builder_a on the tries: see KBA-FINAL-CHECK.tsv row(s) 17 (column "What the held record says") | STATED: t1, t2 | 3 / 0 / 0 | chip:unselected: (no words in revision 2; STATED, four-reader file, proposal (no bin has moved yet): A and B fail on flat bevelled ends instead of a rounded pill; D is unsure.); chip:selected: (no words in revision 2; STATED, four-reader file, proposal (no bin has moved yet): A and B fail on flat bevelled ends instead of a rounded pill; D is unsure.) | 16, 17 | - | kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K09A | STATED: 2 take(s) in order on the sheets | STATED: t3 | 1 / 0 / 0 | none | 18 | - | kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K10 | - | - | - | - | - | - | UNKNOWN: whether a number no order lists needs a line to Project Planner (root to say); source: KBA-FINAL-CHECK.tsv row 1 |
| K11 | - | - | - | - | - | - | UNKNOWN: whether a number no order lists needs a line to Project Planner (root to say); source: KBA-FINAL-CHECK.tsv row 1 |
| K12 | - | - | - | - | - | - | UNKNOWN: whether a number no order lists needs a line to Project Planner (root to say); source: KBA-FINAL-CHECK.tsv row 1 |
| K13 | STATED: 2 take(s) in order on the sheets | none | 0 / 0 / 0 | none | - | - | no piece row for this picture; kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K13a | STATED: 3 take(s) in order on the sheets; fault lines: 3 take(s) on the sheets, standing t3 (2 or more tries made: LR229 allows no third try the same way); knight_builder_a on the tries: see KBA-FINAL-CHECK.tsv row(s) 19 (column "What the held record says") | STATED: t3 | 0 / 1 / 0 | button.gold:normal: The key varies at corners. | 19 | - | KBA-FINAL-CHECK row(s) 19 left open, both shown; kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K13b | STATED: 3 take(s) in order on the sheets; fault lines: 3 take(s) on the sheets, standing t3 (2 or more tries made: LR229 allows no third try the same way); knight_builder_a on the tries: see KBA-FINAL-CHECK.tsv row(s) 20 (column "What the held record says") | STATED: t3 | 0 / 1 / 0 | button.iron:normal: It is one pixel below the height minimum. | 20 | - | KBA-FINAL-CHECK row(s) 20 left open, both shown; kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K14 | STATED: 2 take(s) in order on the sheets; fault lines: 2 take(s) on the sheets, standing t2 (2 or more tries made: LR229 allows no third try the same way) | STATED: t2 | 2 / 1 / 0 | field.text:field: The top edge shifts too much. | 21 | - | KBA-FINAL-CHECK row(s) 21 left open, both shown; kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K14 Gold Edit | STATED: 1 take(s) in order on the sheets; fault lines: 1 take(s) on the sheets, standing t1 (1 try made: under LR229 a second try the same way is still open (UNKNOWN whether one is ordered); knight_builder_a on the tries: see KBA-FINAL-CHECK.tsv row(s) 22 (column "What the held record says") | STATED: t1 | 0 / 1 / 0 | button.small.gold:normal: Joins fail the comparison test; rim stayed grey. | 22 | - | kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K15 | STATED: 3 take(s) in order on the sheets; fault lines: 3 take(s) on the sheets, standing t1 (2 or more tries made: LR229 allows no third try the same way); 3 take(s) on the sheets, standing t3 (2 or more tries made: LR229 allows no third try the same way); knight_builder_a on the tries: see KBA-FINAL-CHECK.tsv row(s) 23, 24 (column "What the held record says") | STATED: t1, t3 | 2 / 2 / 0 | tab:unselected: The cap joins failed the phone-size test even after the slice lines were moved farther into the plain run.; tab:selected: The cap joins failed the phone-size test even after the slice lines were moved farther into the plain run. | 23, 24 | - | KBA-FINAL-CHECK row(s) 23 left open, both shown; kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K16 | - | - | - | - | - | - | UNKNOWN: whether a number no order lists needs a line to Project Planner (root to say); source: KBA-FINAL-CHECK.tsv row 1 |
| K17A | STATED: 2 take(s) in order on the sheets; fault lines: 2 take(s) on the sheets, standing t2 (2 or more tries made: LR229 allows no third try the same way); knight_builder_a on the tries: see KBA-FINAL-CHECK.tsv row(s) 26 (column "What the held record says") | STATED: t2 | 0 / 1 / 1 | bar.boss.dread:band: Tone varies along the painted middle. | 25, 26 | - | 1 piece(s) in R2 not judged (plate.row.row.webp): neither passed nor shown with its fault yet; kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K17B | STATED: 1 take(s) in order on the sheets | STATED: t1 | 2 / 0 / 0 | none | 27 | - | kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K17C | STATED: 2 take(s) in order on the sheets | STATED: t2 | 0 / 0 / 1 | none | 28 | - | 1 piece(s) in R2 not judged (bar.escape.track.track.webp): neither passed nor shown with its fault yet; kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K18A | STATED: 1 take(s) in order on the sheets | STATED: t1 | 1 / 0 / 0 | none | - | - | kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K18B | STATED: 2 take(s) in order on the sheets; knight_builder_a on the tries: see KBA-FINAL-CHECK.tsv row(s) 29, 30 (column "What the held record says") | STATED: t1, t2 | 4 / 0 / 1 | none | 29, 30 | - | 1 piece(s) in R2 not judged (ribbon.caption.ribbon.webp): neither passed nor shown with its fault yet; kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K19A | STATED: 1 take(s) in order on the sheets | STATED: t1 | 1 / 0 / 0 | none | - | - | kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K19B | STATED: 1 take(s) in order on the sheets; fault lines: 1 take(s) on the sheets, standing t1 (1 try made: under LR229 a second try the same way is still open (UNKNOWN whether one is ordered); knight_builder_a on the tries: see KBA-FINAL-CHECK.tsv row(s) 31 (column "What the held record says") | STATED: t1 | 1 / 0 / 0 | banner.danger:banner: (no words in revision 2; STATED, four-reader file, proposal (no bin has moved yet): B and C fail on the green edge fringe; A and D are unsure.) | 31 | - | KBA-FINAL-CHECK row(s) 31 left open, both shown; kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K20 | STATED: 1 take(s) in order on the sheets | STATED: t1 | 1 / 0 / 1 | none | 32 | - | 1 piece(s) in R2 not judged (card.frame.evolved.frame.webp): neither passed nor shown with its fault yet; kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K21 | STATED: 2 take(s) in order on the sheets; fault lines: 2 take(s) on the sheets, standing t2 (2 or more tries made: LR229 allows no third try the same way) | STATED: t1, t2 | 0 / 1 / 1 | card.frame.cosmetic:frame_2: Bottom and right lack even length. | 33, 34 | yes | 1 piece(s) in R2 not judged (card.frame.cosmetic.frame_1.webp): neither passed nor shown with its fault yet; the G2R-4 reading of card.frame.cosmetic.frame_1.webp; kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K22 | STATED: 2 take(s) in order on the sheets; fault lines: 2 take(s) on the sheets, standing t2 (2 or more tries made: LR229 allows no third try the same way); knight_builder_a on the tries: see KBA-FINAL-CHECK.tsv row(s) 35 (column "What the held record says") | STATED: t2 | 0 / 2 / 0 | card.frame.cosmetic:frame_3: All four sides lack enough even length.; card.frame.cosmetic:frame_4: All sides lack even length. | 35 | yes | the G2R-4 reading of card.frame.cosmetic.frame_4.webp; KBA-FINAL-CHECK row(s) 35 left open, both shown; kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K23 | STATED: 2 take(s) in order on the sheets; fault lines: 2 take(s) on the sheets, standing t1 (2 or more tries made: LR229 allows no third try the same way); 2 take(s) on the sheets, standing t2 (2 or more tries made: LR229 allows no third try the same way) | STATED: t1, t2 | 0 / 2 / 0 | card.frame.cosmetic:frame_5: All four sides lack enough even length.; card.frame.cosmetic:frame_6: All four sides lack enough even length. | 36, 37 | yes | the G2R-4 reading of card.frame.cosmetic.frame_6.webp; kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K24 | STATED: 4 take(s) in order on the sheets; fault lines: 4 take(s) on the sheets, standing t1 (2 or more tries made: LR229 allows no third try the same way); 4 take(s) on the sheets, standing t4 (2 or more tries made: LR229 allows no third try the same way); knight_builder_a on the tries: see KBA-FINAL-CHECK.tsv row(s) 38 (column "What the held record says") | STATED: t1, t4 | 3 / 2 / 0 | node:current: Check 6: one compact letter suspect (j) found by OCR on the r5 cut, at piece px; panel.crest:crest: Three leaf folds tripped the letter check. | 38, 39 | - | KBA-FINAL-CHECK row(s) 39 left open, both shown; kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K25 | - | - | - | - | - | - | UNKNOWN: whether a number no order lists needs a line to Project Planner (root to say); source: KBA-FINAL-CHECK.tsv row 1 |
| K26 | STATED: 1 take(s) in order on the sheets; fault lines: 1 take(s) on the sheets, standing t1 (1 try made: under LR229 a second try the same way is still open (UNKNOWN whether one is ordered) | STATED: t1 | 7 / 1 / 0 | cap.dpad:cap: Check 6: one compact letter suspect (J) found by OCR on the r5 cut, at piece px | - | - | kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K27 | - | - | - | - | - | - | UNKNOWN: whether a number no order lists needs a line to Project Planner (root to say); source: KBA-FINAL-CHECK.tsv row 1 |
| K28 | STATED: 2 take(s) in order on the sheets | STATED: t2 | 1 / 0 / 0 | none | - | - | kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K29 | STATED: 2 take(s) in order on the sheets | STATED: t1, t2 | 1 / 0 / 3 | none | 40, 41 | - | 3 piece(s) in R2 not judged (bar.groove.track.track.webp, plaque.land.plaque.webp, bar.health.track.track.webp): neither passed nor shown with its fault yet; kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K30 | STATED: 1 take(s) in order on the sheets | none | 0 / 0 / 0 | none | - | - | no piece row for this picture; kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K30A | STATED: 1 take(s) in order on the sheets; fault lines: 1 take(s) on the sheets, standing t2 (1 try made: under LR229 a second try the same way is still open (UNKNOWN whether one is ordered); knight_builder_a on the tries: see KBA-FINAL-CHECK.tsv row(s) 42, 43, 44 (column "What the held record says") | STATED: t2 | 0 / 1 / 2 | badge:gold: The ends differ in colour; one pixel too short. / KG19: outline overlap 0.958. | 42, 43, 44 | - | 2 piece(s) in R2 not judged (badge.iron.webp, pill.dark.pill.webp): neither passed nor shown with its fault yet; KBA-FINAL-CHECK row(s) 44 left open, both shown; kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K30B | STATED: 1 take(s) in order on the sheets; fault lines: 1 take(s) on the sheets, standing t2 (1 try made: under LR229 a second try the same way is still open (UNKNOWN whether one is ordered); knight_builder_a on the tries: see KBA-FINAL-CHECK.tsv row(s) 45 (column "What the held record says") | STATED: t2 | 0 / 6 / 0 | pips:diamond_filled: Alpha path (KG23): body, loose-island and halo rows pass (halo 5 of 10 levels on dark iron, 7 of 10 on parchment); the danger-hue row fails on 595 soft pixels at alpha 1 to 8. Not ruled: whether that row counts a pixel so faint.; pips:diamond_empty: Alpha path (KG23): body, loose-island and halo rows pass (halo 3 of 10 levels on dark iron, 4 of 10 on parchment); the danger-hue row fails on 364 soft pixels at alpha 1 to 6. Not ruled: whether that row counts a pixel so faint.; pips:star_filled: Alpha path (KG23): body, loose-island and halo rows pass (halo 6 of 10 levels on dark iron, 9 of 10 on parchment); the danger-hue row fails on 572 soft pixels at alpha 1 to 7. Not ruled: whether that row counts a pixel so faint.; pips:star_empty: Alpha path (KG23): body, loose-island and halo rows pass (halo 6 of 10 levels on dark iron, 8 of 10 on parchment); the danger-hue row fails on 986 soft pixels at alpha 1 to 6. Not ruled: whether that row counts a pixel so faint.; pips:dot_filled: Alpha path (KG23): body, loose-island and halo rows pass (halo 3 of 10 levels on dark iron, 3 of 10 on parchment); the danger-hue row fails on 307 soft pixels at alpha 1 to 6. Not ruled: whether that row counts a pixel so faint.; pips:dot_empty: The outline tripped the letter check. Alpha path (KG23): body, loose-island and halo rows pass (halo 4 of 10 levels on dark iron, 6 of 10 on parchment); the danger-hue row fails on 431 soft pixels at alpha 1 to 7. Not ruled: whether that row counts a pixel so faint. | 45 | - | kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |
| K31 | STATED: 1 take(s) in order on the sheets | STATED: t1 | 2 / 0 / 0 | none | 46 | - | kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows); report to Project Planner: UNKNOWN at this desk (no record of a report found); final report not yet mailed (this file is its draft r2) |

## KBA-FINAL-CHECK: the 46 rows

| row | picture | piece | wins (knight_builder_a's words) | why |
|---|---|---|---|---|
| 1 | All | Picture and take coverage | both agree on the bins; take count open, both shown | row 1: "all 87 filed piece rows match the draft's R2 bins"; "71 is the draft's take count ... UNKNOWN at this desk" |
| 2 | All | Cutter check totals | filed R2 (kit_parts_status.tsv) as the bins; the draft's tracker totals stay, relabelled as older tracker entries | row 2: "Label these as parsed older tracker entries, not current cutter totals or KP42 bins"; filed R2 42 / 31 / 14 |
| 3 | K01 | panel.frame:frame | held record (t3 handover) on the tries; the bin is unchanged | row 3: "the t3 handover explicitly calls its edit of t2 a change of way. It is not a third same-way paint" |
| 4 | K02B | divider:divider | no conflict on the bin: R2 fault as filed | row 4: the trial "did not repair the cut, count as paint or move the fault" |
| 5 | K02B | tooltip:plate; tooltip:pointer | held record (K02B t2 Desk Note) on the tries; R2 not judged for the plate as filed | row 5: "Both tooltip parts have one delivered paint try, t1"; "The plate's reader fault is a proposal only" |
| 6 | K03A | section.strip:iron | R2 not judged (newer) over the old sheet word | row 6: "File the R2 not-judged bin as written" (KP43, KG24) |
| 7 | K03C | section.strip:gold | R2 passed | row 7: "R2 passed stands" |
| 8 | K04 | floor.iron:floor; B ii model | held record: t1 stays the entry, B ii its own passed row; grouping of the four wide trials open, both shown | row 8: "t1 stays the entry"; "UNKNOWN: independent same-way grouping of the four wide trials" |
| 9 | K05 | floor.parchment:floor | R2 passed (newer) over the old open word | row 9: "Newer R2 says passed. The old open word is not the standing piece's verdict" |
| 10 | K06 | panel.parchment.frame:frame | R2 fault as filed; the reason open, both shown (KG13/KP25 ruling and the KG11 span reading) | row 10: "Keep fault; distinguish the held mark ruling from the measured span/repeat failure" |
| 11 | K06 | card.frame.default:frame | R2 not judged for the heavy frame over the sheet word | row 11: "Use R2 not judged for heavy" |
| 12 | K07 | card.frame.dark:frame | R2 not judged (newer) for iron | row 12: "Keep newer R2 not judged for iron, not a whole-sheet fault" |
| 13 | K07 | card.frame.gold:frame | R2 fault (newer) | row 13: "The newer R2 fault stands"; "Do not call the records conflicting on the same test" |
| 14 | K08 | slot:slot; well.art:well | held record: filed passes bind slot to t1 and well to t2 | row 14: "superseding the older note that both stood on t1" |
| 15 | K08 | scroll:track; scroll:thumb | R2 faults as filed; the draft's "Check 5" label yields to the held labels | row 15: "those figures are long-axis diagnostic values, not stock Check 5"; "Keep the filed faults, with each test labelled" |
| 16 | K09 | chip:unselected; chip:selected | R2 passed for both chips over the old sheet | row 16: "The old sheet does not trump the newer two R2 passes" (KG22) |
| 17 | K09 | bubble.count:bubble; plate.stat:plate | held record on the tries (bubble one delivered try; stat four appearances) | row 17: "four paint appearances, not four same-way tries. The bubble has only one delivered try" |
| 18 | K09A | plate.stat:plate | R2 passed | row 18: "R2 passed governs, t4 is a kept nonstanding take" |
| 19 | K13a | button.gold:normal | R2 fault bin as filed; its reason open, both shown (stale per KG2/KG22) | row 19: "Flag the stale R2 reason without supplying a new bin" |
| 20 | K13b | button.iron:normal | R2 fault as filed; method grouping of the attempts open, both shown | row 20: "Keep height fault; exact method grouping of every split attempt is UNKNOWN" |
| 21 | K14 | field.text:field | R2 fault as filed; its wording open, both shown (KG13 clears the one-pixel row) | row 21: "Keep filed fault, without substituting a bounded reading for a stock bin" |
| 22 | K14 Gold Edit | button.small.gold:normal | R2 fault over the tracker's no fail | row 22: "R2 fault wording is supported" |
| 23 | K15 | tab:unselected; pips:square_filled; pips:square_empty | held record on the tries of the companions; full counts open, both shown | row 23: "No third delivered attempt for these companions"; "UNKNOWN: complete same-method counts" |
| 24 | K15 | tab:selected | R2 fault as filed; three sheet takes, not three same-way tries | row 24: "Keep three sheet takes, not three same-way tries" |
| 25 | K17A | bar.boss.dread:band | R2 tone fault (newer) over the tracker's no fail | row 25: "This explains the newer R2 tone fault" |
| 26 | K17A | plate.row:row; bar.escape.track:track | held record on the tries (Escape: K17A t1, K17C t1, K17C t2) | row 26: "Escape's three piece attempts are K17A t1, K17C t1 and K17C t2"; KP36 |
| 27 | K17B | bar.boss.twin:divider | R2 passed as filed | row 27: "Keep R2 passed as filed without implying the KG9 assay passed" |
| 28 | K17C | bar.escape.track:track | R2 not judged as filed; the shape mismatch shown beside it, both shown | row 28: "show the shape mismatch separately from R2 not judged" |
| 29 | K18B | knob.round:knob; toggle.track:off; toggle.track:on; ribbon.caption:ribbon | R2 | row 29: "R2 governs; there is one delivered t1 take for these companions" |
| 30 | K18B | path.dash:travelled | R2 passed (t2) | row 30: "Keep t2 passed as filed, not a 4:3 shape failure" (KG9, KP13, KP23) |
| 31 | K19B | banner.danger:banner | open, both shown: R2 passed and the four-reader proposal's fault | row 31: the edge count is "not a painted try, proof of key fringe, or a filed fault" |
| 32 | K20 | card.frame.evolved:frame; seal:seal | R2 (frame not judged, seal passed) | row 32: "R2 not judged for frame and passed for seal govern" |
| 33 | K21 | card.frame.cosmetic:frame_1 (iron) | R2 not judged over the proof word FAULT | row 33: "the separate as-it-stands proof word FAULT is not KP42 status" |
| 34 | K21 | card.frame.cosmetic:frame_2 (oak) | R2 fault as filed (row names no change) | row 34: "still fails bottom and right on repeats" |
| 35 | K22 | card.frame.cosmetic:frame_3 (gold); frame_4 (stone) | R2 faults as filed; the file names open, both shown (filed frame_3 gold is auto-file frame_4; filed frame_4 stone is auto-file frame_3) | row 35 |
| 36 | K23 | card.frame.cosmetic:frame_5 (leather) | R2 fault | row 36: "R2 fault stays"; standing leather t2 is auto-file frame_6, both names shown |
| 37 | K23 | card.frame.cosmetic:frame_6 (bone) | R2 fault | row 37: "R2 fault stays" |
| 38 | K24 | node:cleared; node:current; node:open; node:locked | R2 as filed (current keeps its OCR flag); held record on the tries (t1 only) | row 38: "The four nodes have only t1, not four tries"; "the blind not-seen finding is not a ruling to clear it" |
| 39 | K24 | panel.crest:crest | R2 fault as filed; allocation of the four crest tries open, both shown | row 39: "this does not clear the OCR fault"; "UNKNOWN: full same-way allocation of all four" |
| 40 | K29 | plaque.land:plaque | R2 not judged | row 40: "R2 not judged stands, not the old sheet fault or a pass based on the bounded read" |
| 41 | K29 | bar.groove.track:track; bar.health.track:track; plate.pointed:plate | R2 as filed; held record on the tries (health t2 a comparison) | row 41: "Neither named read scores all KG24 uses"; "health t2 is a comparison" |
| 42 | K30A | badge:iron | R2 not judged | row 42: "R2 not judged is consistent, not a mirror fault" |
| 43 | K30A | badge:gold | R2 fault, with the held reason (outlines and 179/180) over the old colour number | row 43: "do not retain the old colour number as the current mirror reason"; method grouping UNKNOWN |
| 44 | K30A | pill.dark:pill | R2 as filed (no bin moves); full-use Check 11 open, both shown | row 44: "The full-use stock Check 11 stays UNKNOWN; no bin moves" |
| 45 | K30B | pips:diamond_filled; diamond_empty; star_filled; star_empty; dot_filled; dot_empty | R2 faults as filed | row 45: "Reporting the counts is not a ruling to ignore faint pixels"; "no held clearance" |
| 46 | K31 | header.bar:bar | R2 passed | row 46: "R2 passed stands" |

## The done condition (STATED by root, 7:16 PM MT)

Every picture reported to Project Planner as passed or as shown with its fault after its tries; the kit files landed; the final report mailed. The last column of each row names what its records still lack against that. None of the three is met for the kit as a whole at this desk: landing 23 is not in, and the report is a draft.

## Cells painter_ab could not source

- K01, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K01, UNKNOWN (draft): painter of t1 not in a brief name
- K01, UNKNOWN (draft): painter of t2 not in a brief name
- K01, UNKNOWN (draft): painter of t3 not in a brief name
- K02A, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K02B, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K03A, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K03B, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K03C, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K03D, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K04, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K04, UNKNOWN (draft): painter of t1 not in a brief name
- K04, UNKNOWN (draft): painter of K04 Larger Floor B ii model (no take number) not in a brief name
- K04, UNKNOWN (draft): painter of K04 Wide Trial t1 not in a brief name
- K04, UNKNOWN (draft): painter of K04 Wide Trial t2 not in a brief name
- K04, UNKNOWN (draft): painter of K04 Wide Trial t3 not in a brief name
- K04, UNKNOWN (draft): painter of K04 Wide Trial t4 not in a brief name
- K05, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K05, UNKNOWN (draft): painter of t1 not in a brief name
- K06, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K07, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K08, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K08, UNKNOWN (draft): painter of t1 not in a brief name
- K09, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K09, UNKNOWN (draft): painter of t1 not in a brief name
- K09, UNKNOWN (draft): painter of t2 not in a brief name
- K09A, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K10, what the done condition still needs: no record says whether an unordered number is reported
- K11, what the done condition still needs: no record says whether an unordered number is reported
- K12, what the done condition still needs: no record says whether an unordered number is reported
- K13, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K13, UNKNOWN (draft): painter of t1 not in a brief name
- K13, UNKNOWN (draft): painter of t2 not in a brief name
- K13, UNKNOWN (draft): no cut piece stands on this picture in the status file
- K13a, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K13a, UNKNOWN (draft): painter of t1 not in a brief name
- K13a, UNKNOWN (draft): painter of t2 not in a brief name
- K13a, UNKNOWN (draft): painter of t3 not in a brief name
- K13b, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K13b, UNKNOWN (draft): painter of t1 not in a brief name
- K13b, UNKNOWN (draft): painter of t2 not in a brief name
- K13b, UNKNOWN (draft): painter of t3 not in a brief name
- K14, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K14 Gold Edit, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K14 Gold Edit, UNKNOWN (draft): painter of t1 not in a brief name
- K15, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K15, UNKNOWN (draft): painter of t1 not in a brief name
- K15, UNKNOWN (draft): painter of t2 not in a brief name
- K15, UNKNOWN (draft): painter of t3 not in a brief name
- K16, what the done condition still needs: no record says whether an unordered number is reported
- K17A, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K17B, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K17C, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K17C, UNKNOWN (draft): painter of t1 not in a brief name
- K17C, UNKNOWN (draft): painter of t2 not in a brief name
- K18A, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K18B, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K19A, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K19B, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K20, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K21, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K22, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K23, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K24, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K24, UNKNOWN (draft): painter of t1 not in a brief name
- K24, UNKNOWN (draft): painter of t2 not in a brief name
- K24, UNKNOWN (draft): painter of t3 not in a brief name
- K24, UNKNOWN (draft): painter of t4 not in a brief name
- K25, what the done condition still needs: no record says whether an unordered number is reported
- K26, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K26, UNKNOWN (draft): painter of t1 not in a brief name
- K27, what the done condition still needs: no record says whether an unordered number is reported
- K28, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K28, UNKNOWN (draft): painter of t1 not in a brief name
- K28, UNKNOWN (draft): painter of t2 not in a brief name
- K29, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K30, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K30, UNKNOWN (draft): painter of t1 not in a brief name
- K30, UNKNOWN (draft): no cut piece stands on this picture in the status file
- K30A, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K30A, UNKNOWN (draft): painter of t2 not in a brief name
- K30B, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk
- K30B, UNKNOWN (draft): painter of t2 not in a brief name
- K31, what the done condition still needs (report to Project Planner): no record of a report to Project Planner on disk

Counts: 45 rows (K01 to K31, with the split pictures of the draft and one line for each number no order lists); 84 cells could not be sourced.

