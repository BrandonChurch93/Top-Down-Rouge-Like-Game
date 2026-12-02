# Final kit report: addendum after landing 14 (PAB-REDRAW-29)

Prepared by painter_ab for root. Clock at writing: 5:01 PM MT, Tue Dec 1 2026. No new draft: this addendum sits beside the final kit report draft 17 (r6/kit/out/pab53/FINAL-KIT-REPORT-DRAFT17.tsv, sha256 32f6dbddf95067665d92e0015927e54f733dd890353e8afdec18a32932721eb5) and PATH-TO-DONE as of landing 13 (PATH-TO-DONE-L13.tsv, sha256 3abc638ce1b2702a9211a96645373f7a00bbeb3ebe5767c9ff9068391301e88a), whose text is left as written. Landing 12 = ba2cdf23e3b9fd274c756ee7b531543d3407a5fb, landing 13 = 22e6f41f91f18db7ca32f2760d45e3d6a4f83b32 (STATED by root, PAB-REDRAW-29); landing 14 is painter_ab's plan r6/kit/out/pab53/land_r14/STAGE-PLAN-R14.md (DRYRUN-clean), its commit is the commit that carries this file; its id stands in the first line of root's Mail 20 to Project Planner. Parts data revision 15 (land_r14/parts/kit_parts_status.json, sha256 164d201f2d58d21373d18792524c247afbad4e1c15f689d57bc44a591f315168).

Root's working picks 367, 371 and 372 and Project Planner's proposals; nothing here is Brandon's rule or an approval. Only Brandon approves a look. Three bins only: passed, fault, not judged; clear is not "passed". Labels: MEASURED (counted by a tool here), STATED (written by someone, named), UNKNOWN.

## The new entry, as the data table holds it

Entry code O9F: painter_ab's code for the piece, a part of its own beside O9 (slot.hud), by the ledger's rule of a letter after the code it grows from (as A1.4L beside A1.4). LEDGER.tsv has no row of this name; painter_ab writes nothing to the ledger.

| part | code | piece(s) | bin | tries spent, shown with its fault | STAND-IN (what goes to the build if not landed) | where it stands | ledger state | newest blind reading | why, with whose | faults named | longest use | tries (K: takes made) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| B | O9F | slot.hud final (the HUD slot with the gold rim) | not judged | - | - | landing 14 (the commit that carries this file; its id stands in the first line of root's Mail 20 to Project Planner); landing 14 adds: slot.hud.final.png (ASK5 take 1, made by code from RO9 take 1) not judged (root's working picks 367, 371, 372, PAB-REDRAW-29: bin by pick 241; the cutter's tests and words on the row; beside slot.hud.slot.png, not changed; Project Planner loads it as slot.hud.final, Ask 5, P2C-179 (g)) | landed, not judged (painter_ab's row; no LEDGER.tsv entry row of this name) | no blind round row for this part | STATED Project Planner proposal, 4:33 PM MT, Dec 1 (r6/pp/in/mail_pp_dec1_1633.txt, Ask 5, P2C-179 (g)): "The HUD slot with the gold rim, as your Take B lays it [...] A fixed piece, 186 px or more. My side loads it as slot.hud.final. Until it lands the ordinary slot stands in." Made by code by look_developer_b (LDB-REDRAW-31; root's pick 367); read by the cutter as a landed file (KBA-REDRAW-46; pick 371). | none named in the files read: look_developer_b logs none ("None on Take 1"); the cutter marks no fault (T3 "same shape and corner clips; the bright rim probe spans differ"; T4 "not judged"); the rim's colour has two readings and no line set (246, 188, 62 vs rail 249, 192, 65; 244 / 186 / 59.5 vs 243 / 178 / 54, 7.45 dE) | Project Planner: "A fixed piece, 186 px or more"; filed at 220 x 220 px (MEASURED); ruling P2C-179 (g) as quoted in root's order LDB-REDRAW-31: "painted at 186 px or more, the slot's largest use" | - |

The row in parts data revision 15: part_id slot.hud, piece final, file redraw/slot.hud.final.png (48,588 B, 220 x 220 px, sha256 5371d60bab211571cc37baf8ec062d25f73466d077f98ba7adccadf70324fb71), bin not judged. Its words carry look_developer_b's record and mail, the cutter's tests, readings and mail as written, both rim colour readings side by side, root's 4:48 PM MT measure with root's correction, 5:00 PM MT, beside it (on alpha above 0, 41,576 px lie more than 8.0 px from the contour and 0 of them differ; root's 41,556 was counted on alpha at or above 128, 48,180 px), and Project Planner's words.

## Its path-to-done row

| who owes it | kind | id | piece | the one thing owed | can root order it now | label | why, with whose | STAND-IN (draft 17) |
|---|---|---|---|---|---|---|---|---|
| Brandon | entry | O9F | slot.hud final | Brandon's eyes on the composed screens | only root shows Brandon; whether the composed screens exist is UNKNOWN to painter_ab | STATED | lands in landing 14, not judged; a fixed piece with no run or join (the cutter's T4 "not judged"), so no blind join reading is owed by pick 262; its rim colour stands as two readings with no line set; Project Planner loads it as slot.hud.final (4:33 PM MT, Ask 5; root, PAB-REDRAW-29) | - |

## Counts after landing 14 (MEASURED)

- Entries by bin: passed 0; fault 15; not judged 121; total 136 (draft 17's 135 entry rows, MEASURED in its .tsv: fault 15, not judged 120; plus O9F, not judged).
- Entries landed and not landed: landed 112, not landed 24 (base as of landing 13: landed 111, not landed 24, MEASURED by root and by painter_cd's second-hand check of part B, r6/kit/out/pcd31/PCD31-RESULT.md, sha256 f7994906513f5bb0; draft 17's line says 110 and 25 because A17 is landed in its own right; plus O9F, landed).
- STAND-IN cells: 25 entry rows and 6 K rows, unchanged (the same base; draft 17's line says 16; O9F lands, so it carries none). Project Planner's "Until it lands the ordinary slot stands in" ends when landing 14 is on main.
- Redraw rows in parts data revision 15: 171; passed 0, fault 17, not judged 154 (revision 14: 170; 0 / 17 / 153).
- Path to done: Brandon owes one more row (O9F); every other row of PATH-TO-DONE-L13 stands.

## K01 to K31 and the K path table

Unchanged. No K bin moves (K pictures: passed 6, fault 10, not judged 15, as in draft 17). The K path table (FINAL-KIT-REPORT-DRAFT17-K-PATHS.tsv, sha256 f2bdc29d5f574be340656d939380394a7b3888fe4af18eb7fd107ec8432fa389) is unchanged: slot.hud.final is a part of its own, not K08's slot.slot; K08 keeps its two rows (slot.slot, and slot.hud.slot from landing 12).
