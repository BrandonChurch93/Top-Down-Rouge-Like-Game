23 mismatches.

2026-12-01 MST (TZ=America/Boise). MEASURED: all seven hand-in pins matched root's stated bytes and SHA-256 prefixes. Read-only audit of the hand-in; only these two audit files were written. Each ID is one finding, not one copy of a finding: mirrored MD/TSV rows and repeat mentions are not counted twice. M10 and M23 each identify one table-wide presentation problem, not a separate bad verdict for each row.

## 1. Entry rows, landings, takes and readings

MEASURED: all 136 Part B keys, bins, ledger-state strings and landed/not-landed dispositions agree with pass 15; O9F is the 136th. I joined current part paths and take IDs, not just part families. The numeric landing claims match once the removed 3.19 file and legacy-only Mend 2 paths are separated from current redraw landings. In particular, 3.3's L5 PNG is R3.3 take 3, fault; its L6 970 WebP is R3.3 take 2, not judged. O9 is the painted L12 slot, O9F the by-code L14 final slot. The newest binding results for JR16–JR19 agree; M01 is the omission of the JR16 strict result and the affirmative contradiction elsewhere. Plate.boss_name's JR19 strict result is correctly printed as not judged.

| ID | File / row | Draft 18 value | Second-hand value |
|---|---|---|---|
| M01 | MD 74, 233; Data B 1.4 | JR16 take 6 clear; no card differs without the set-aside | MEASURED from PCD34-JR16-19.tsv and the allowed JR16 result exports: seven binding clears; strict not judged on JR16-003 (600 × 590 px) and JR16-006 (1437 × 402 px). STATED Planner 2:59 PM, A.1: take 5 stays drawn, take 6 stays held; neither bin changes. |
| M02 | MD 76; Data B 1.6 | JR3a seal.star RA5_t1 clear | MEASURED: RA5_t1 is A5. This row is R1.6_t1, seal, with no own blind reading found. |
| M03 | MD 87; Data B 2.3 | JR3a gold RA2g_t3 clear only | MEASURED: keep that gold reading and add the newer JR3b iron RA2i_t1 clear; both takes land under 2.3. |
| M04 | MD 99; Data B 3.2 | JR6 box R3.2_t3 clear and Pause R3.2h_t2 clear under 3.2 | MEASURED: JR6 box R3.2_t3 clear is 3.2; the Pause take and reading are A17, which has its own landed row. |
| M05 | MD 162; Data B A1.3 | JR12 shows on RA1.3L_t3 / RA1.3L_t2 under the bought frame | MEASURED: those are the repaint A1.3L's readings; no painted take or direct blind reading for the bought frame. |
| M06 | MD 163; Data B A1.4 | JR13 B2 clear on RA1.4L_t2 under the bought frame | MEASURED: that is the repaint A1.4L's reading; no painted take or direct blind reading for the bought frame. |
| M07 | MD 164; Data B A1.5 | JR12 clear on RA1.5L_t2 / shows on RA1.5L_t3 under the bought frame | MEASURED: those are the repaint A1.5L's readings; no painted take or direct blind reading for the bought frame. |
| M08 | MD 185; Data B T3 | JR5 pill.dark.riveted R1.10c_t1 clear | MEASURED: that take belongs to 1.10. T3's own result is JR4 pill.dark.plain RT3_t1 clear. |
| M09 | MD 196; Data B T12.brown | JR5 plate.note RT12_t4 clear | MEASURED: RT12_t4 is T12; Refund brown is unpainted and has no own blind reading. |
| M10 | MD/TSV Part B, newest take | No dedicated newest-take value; prose sometimes names only a different take, or the file and no take | MEASURED: not fully recoverable from the entry table by itself. In pass 15, 1.9 has unlanded R1.9_t2 besides selected RA3d_t1 and RA3g_t3; 2.8 has R2.8c_t6 as a draft record only, with R2.8c_t3 shown; 2.11 newest filed R2.11_t3 (unlanded); 3.11 newest filed R3.11_t4 (unlanded; t3 is retained); RI.9 has RI.9_t1 and RI.9g_t1; O9F is slot.hud.final_t1, by code. Distinguish newest filed, landed, drawn and blind-read so a reader cannot substitute one for another. |
| M11 | MD 116 / Data B 3.19; Path MD 78 / Data 3.19 | L6 added JR12's words to field.text.field; Path says L6 carries it on its row | MEASURED from exact L5→L6 status rows: both SHA-256 values stayed put; the words changed on redraw/field.text.field_c2.png, not on redraw/field.text.field.png. The c2 PNG landed L5, received the JR12 note L6 and was mended L16; the older L3 PNG was removed L10. |

MEASURED: 3.4's reuse of 2.3's RA2i_t1 is explicitly linked, not its own landed take. 3.32 distinguishes the shown take 1 from take 3, a landed fault look for the star. RI.8's six L10 first takes are named separately at MD 257 (RI.8ag_t1, RI.8b_t1 and RI.8bg_t1), and its four L3 pieces are RI.8a_t2. RI.28a_t1 is the landed cracked shield; RI.28b_t1 is the draft-only heart. The absence of an exact take string in the entry row does not by itself show a wrong take elsewhere.

## 2. Counts

MEASURED from pass 15 entry keys and exact revision-17 file paths (status TSV; pass 15 join in PCD34-REDRAW.tsv):

| Scope | Total | Passed | Fault | Not judged | Landed | Not landed |
|---|---:|---:|---:|---:|---:|---:|
| Original entries | 135 | 0 | 15 | 120 | 111 | 24 |
| With O9F | 136 | 0 | 15 | 121 | 112 | 24 |
| Revision 17 redraw files | 171 | 0 | 17 | 154 | 171 | 0 |
| K numbers | 31 | 6 | 10 | 15 | n/a | n/a |

MEASURED: the K split is 6 numbers without pictures and 9 cutter measures, consistent with STATED Planner 5:50 PM (points 6–7) and root pick 383. Draft 8 and draft 18 match on all 31 K bins; the r5 per-picture snapshot also agrees when equivalent labels are normalized. That does not prove no intervening change and reversal. The three mixed-bin redraw entries (1.12, 3.3, 3.32) are correctly named.

| ID | File / row | Report value | Second-hand value |
|---|---|---|---|
| M12 | Draft MD 229, L13 / revision 14 | 171; 0 passed, 17 fault, 154 not judged | MEASURED L13 status TSV: 170; 0 passed, 17 fault, 153 not judged. |
| M13 | Draft MD 256, L10 / revision 12 | 171; 0 passed, 17 fault, 154 not judged | MEASURED L10 status TSV: 147; 0 passed, 16 fault, 131 not judged. STATED root PAB-REDRAW-26 agrees. |
| M14 | Draft MD 230, JR18 | 2 real, 7 controls | STATED root picks 332, 333 and 336: 8 cards, 2 real and 6 controls, superseding the seven-control proposal (pick 326). Both real binding results clear. |
| M15 | Draft MD 13, 283, STAND-IN cell count | 25 filled entry cells, 0 filled K cells | MEASURED: 25 non-placeholder entry cells (24 not landed and 3.32), 6 non-placeholder K cells. All six K cells deny there is a piece, picture or stand-in: 0 actual K stand-ins. The cell count and the stand-in count are not interchangeable. |

- MEASURED, other table counts: 3 entries and 10 K rows marked shown with fault after tries; K Paths has 94 rows across 31 K numbers, 45 name a legacy fallback and 6 have no picture. All 88 selected file paths join revision 17 with the reported bin. The source Part A take/call tallies are STATED from v8/r5 and the cutter; no raw painting inventory recount was made.
- MEASURED, other landing counts: L9 has 141 redraw files (0/16/125); L12 has 164 (0/16/148), adding 17; L13 lists seven newly filed/replaced picture paths, with the same-path 3.33 replacement yielding only six net new rows. The six L10 stat additions and removal of the old field file are in the L10 files. L9 17 touched (12 added, 5 changed) and L10 18 (12 added, 1 removed, 5 changed) are STATED root PAB-REDRAW-26, not independently inferred from the commit list. The earlier inherited L2/L3 totals are STATED root in PCD-REDRAW-13/landing records, not L16 counts.
- MEASURED, mends from text records: L15 has two redraw files and 1,448 and 42 cleared pixels; L16 has 42 files, 22 legacy/20 redraw. PCD34-MENDS.tsv and revision status rows bear out unchanged bins, and the facts list 25 partial mends where the control failed. STATED root PAB-REDRAW-33 / pick 384 (MEASURED by root): 12,287 distinct changed pixels, 12,302 by line, overlap 15. Kept as source measurements; I did not open pixels.
- MEASURED, blind counts: export summaries and root's picks bear out JR15 seven binding clear / seven strict not judged; JR16 seven real and twelve controls (strict correction M01); JR17 16 real and 12 controls, 15 clear and one shows; JR19 four real and 12 controls (strict caveat on plate.boss_name). STATED cutter/root picks 314 and 316 support the first JR17 control-screen claim, five of 15 token hits, and reported measurements on the illustrations. The plinth's pixel counts and MADs, the layouts' dimensions and the cutters' local test counts are source measurements, not remeasured on pictures for this desk.
- MEASURED, other prose scopes: Planner's 10:41 AM ruling accounts for the 15 held entry codes and nine PAINT slots, not 15 paint orders. The L14 addendum and looks commit titles support one coded slot, three icon.packs takes and four Land looks; no parts-row claim for the looks. The three entries whose ledger explicitly has `Order sizing: UNKNOWN` and that gain a LONGEST-USES row are 3.1, 3.24 and 3.26; the 11 names still UNKNOWN are listed in the report. This is not a count of every LONGEST-USES import. Path counts are checked in section 5.

## 3. Commit IDs and clocks

MEASURED: no actual commit ID absent, ambiguous, or paired with a wrong clock or landing in the tested draft/path files. I resolved each hex commit or prefix in the five files to `/dev/shm/main_commits_dec1.tsv`, checked landing/looks/report identity separately and converted UTC clocks to America/Boise. `87acb504a2d1`, `db89be94c33dc959`, `65afd8dd` and `4a347529` are asset digests, not commits. L6 is right for the words, not the L5 asset; see M11.

- M16, MEASURED: Draft MD 229 and 422 print `@@L13@@`; the kit L13 commit is `22e6f41f91f18db7ca32f2760d45e3d6a4f83b32`, already in the header. The reports-only commit `e8143bf523afc7ed0fc58ad2299a6bd1445caf8b` is different.
- M17, MEASURED: Draft MD 231 and 422 print `@@L12@@`; the kit L12 commit is `ba2cdf23e3b9fd274c756ee7b531543d3407a5fb`, already in the header.

## 4. Planner quotations

None. MEASURED: the direct quotations attributed to the eight named mails match contiguous mail text. This includes 11:04 point 5, 3:53 on JR19, 5:50 points 6–7 (including repeated K notes in the data and path files), and 6:29 points 1, 2, 3, 4 and 7 (including the Dread JSON). The Take C excerpt ends at “three” before the mail's comma and next clause; no quoted words were changed. 2:59, 3:35, 4:33 and 5:14 are used as dispositions/paraphrases, not presented as direct quotation in the named-mail clauses. The 10:41 order, outside the eight, also matches after decoding the mail's `&lt;` and `&gt;` in the two model placeholders; that is escaping, not different words.

## 5. Path to done

MEASURED: 142 unique rows, 133 entries and 9 K; as printed, Brandon 125, cutter 9, Project Planner 7, UNKNOWN 1. Labels: 36 MEASURED, 105 STATED, 1 UNKNOWN. K10, K11, K12, K16, K25 and K27 have no Path row and no STAND-IN. Path does not have a bin column; no explicit Path bin contradicts the Part A/B entry bin. A1.3/A1.4/A1.5 say “with its fault named” and give the legacy file's fault in the same row, not a fault bin on the entry. Their separate blind attribution problem is M05–M07. The three excluded entry keys are 2.8, 2.11 and 3.11 (tries marked).

STATED by knight_builder_a, r5/NJ14/NJ15, as reported: K02 needs tooltip endpoints/C8/four-shape lays; K06 default-frame upper-left endpoint/C8/actual join and repeat proof; K07 dark-frame true sizes and eligible KP42 form; K17 a grain/drift rule and true phone extrema; K20 evolved-frame lower endpoints/C8 and four-shape lays; K21 actual cosmetic-frame narrow/wide four-shape rasters and eligible reading sites; K29 real width extrema rather than ceilings; K30 implemented extrema and paired phone Text-size heights. All nine including K03 are assigned to the cutter. STATED root PAB-REDRAW-33: table path and commit not mailed at 6:31 PM. Path's “yes” can mean root may issue the order, not that the cutter has final inputs and can score now.

- M18, MEASURED: Path MD 175 / Data RI.8 says UNKNOWN, unsorted. Exact revision-17 measured rows for the four L3 and six L10 stat icons all say `fixed`; there is no blind round row. STATED root pick 262 as printed in Path: landed, fixed whole pieces with no blind reading owe Brandon's composed look. Applying the printed rule unless root names an override gives Brandon 126, cutter 9, Planner 7, UNKNOWN 0; same 142 rows and no bin movement.
- M19, STATED by knight_builder_a: Path MD 20 / Data K03 says “its open question” and truncates the reason after the Check 11 pass. KBA-NJ14 / r5 K03 section.strip:iron specifically owes Check 9, a proved Way 1 mirror at widest use, not a stock placeholder or another statement of the limited Check 11 pass.

## 6. Stage plan

None. MEASURED: nine distinct target names, nine exact byte counts and SHA-256 matches, 3,996,476 B in total. The report and path files, picks draft, ledger pair and PCD34 result are all the files listed. Stage ledger MD and TSV equal the working pass 15 SHA-256 values `c0c388b465fa0700cd899b62b8da2fdf4c6aa20b396b6c903294e6b3d9c016c1` and `9f75c4a97eb4b558850f63084e3e6bd1c3d5d49704915da027477ee43783ae18`. No target occurs in root's full 5a73edc1 snapshot or the L14–L16 plan tables. No staging, Git, or image open was run; I verified the plan records and local files only.

## 7. Other reader-facing findings

- M20, MEASURED: Draft MD 313 labels the K Paths source L13/revision 14. Its 88 selected paths and bins agree with L16/revision 17 (plus 6 no-picture entries); draft 18 is an L16 record. The heading misstates the basis of the current view.
- M21, MEASURED: Draft MD 414 sends “every not judged row” to Brandon and points to the STAND-IN list “below” (it is above). It conflicts with the report's own six not owed, nine cutter-first, and separate Planner work. Limit that direction to the named Brandon reviews.
- M22, MEASURED / STATED Planner: the historical MD 420–428 subsection is marked as L13, but retains live imperatives about loading at L13 and Ask 4 following when guide sheets are in. Current sections and Planner 6:29 point 1 have the combined L14–L16 load, and the four Ask 4 looks are already in looks landing 2. Keep any historical text clearly out of the current task list.
- M23, MEASURED: the imported computer dimensions read `pt [px of 1920x1080]` on 31 Part B rows (example MD 73, 1.3, 1190 × 515). LONGEST-USES.md defines the computer numbers as px of 1920 × 1080 and the phones/iPad numbers as pt. The numeric example agrees; the label does not.

MEASURED, uncounted scope note: Part B prints bare legacy WebP names for same-family L16 mends on 1.5, 1.6, 1.8, 3.12, 3.17 and 3.21. PCD34-MENDS.tsv distinguishes these as `parts/`, not `parts/redraw/`. Those landing associations are real; explicit paths would keep the displayed legacy bins from being taken as changes to redraw bins. The four PCD34 evidence TSVs are not in the nine-file plan; whether root intends to publish those appendices is UNKNOWN. This does not fail the nine-row byte gate.
