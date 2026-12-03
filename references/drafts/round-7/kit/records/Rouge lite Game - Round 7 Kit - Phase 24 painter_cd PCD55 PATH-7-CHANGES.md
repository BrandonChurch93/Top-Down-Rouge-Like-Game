# PATH-7 changes | 10:35 MT, Wed Dec 2 2026

PATH-7 carries 82 records, the same native rows and page bindings as PATH-6. Baseline: `r6/marks/out/pcd53/PHASE24-PATH-6.tsv` (119817 B, SHA-256 `54ffd9ed37cc190f2eb8709def23cebc7b03c5b180ac2c19bf50862f27e2ef34`). MEASURED on the available hand-ins and sent trail; not a new review, admission, or look decision. Row 41 and the linked row 83 count as two ledger records, one dispatch.

## State counts

| Exact state | PATH-6 | PATH-7 |
|---|---:|---:|
| Bare _r1_t1 checked; PAB75 a/b passed, c measured not judged, d not judged | 0 | 1 |
| Bare _r1_t1 checked; PAB75 a/b/d passed, c measured not judged | 0 | 1 |
| Generated floor inside resolved _r1 footprint only; painter_ab: a, b and d passed; c measured not judged | 3 | 3 |
| HBA stage two resolved _r1; root MEASURED footprint 53779 px | 1 | 0 |
| HBA stage two resolved _r1; root MEASURED footprint 61010 px | 1 | 0 |
| KBB 3b and a2 not judged; 4o passed scoped only; LDA 5b not judged | 1 | 1 |
| KBB _d3 bare NOT JUDGED (7/0/7/0); a3 earlier fault withdrawn, root rules not judged | 1 | 1 |
| KBB scoped read: 3b and 5b not judged; 4o passed | 2 | 2 |
| KBB scoped read: 3b, a1, 4o and 5b not judged | 1 | 1 |
| KBB stage two _r1 resolved; old mark 0 and footprint 0 | 1 | 1 |
| LDA _d2 mask FAULT; PAB73 _d3 mask FAULT; KBB _d3 bare NOT JUDGED | 1 | 1 |
| LDA _h4 mask FAULT (2 ink px); KBB _h4 bare NOT JUDGED (7/0/6/0) | 1 | 1 |
| LDA line 11b/5b NOT JUDGED; no seam seen at 200% | 1 | 1 |
| LDA line 11b/5b PASSED, scoped | 1 | 1 |
| New _r1 masks resolved; no paint order verified | 0 | 2 |
| New _r1 masks resolved; paint order drafted, not issued | 0 | 3 |
| New mask order declined by both proposed hands; no new set | 0 | 2 |
| PAB64 overall not judged (7 passed, 0 faults, 4 not judged, 1 tie); PAB67 line 6 passed on maker _h1 only | 1 | 1 |
| PAB65 3b not judged; LDA 5b not judged | 1 | 1 |
| PAB65 3b not judged; LDA 5b not judged; two local seams STATED by LDA, not binned | 1 | 1 |
| PAB68 _h2 bare NOT JUDGED (10/0/3/0) | 1 | 1 |
| PAB68 _h3 mask mend passed; HBA _h3 bare NOT JUDGED (9/0/3/0) | 1 | 1 |
| decided | 5 | 5 |
| hands differ, at seats | 12 | 12 |
| no PCD43 row | 11 | 11 |
| on the review page | 12 | 12 |
| read by a second hand | 22 | 15 |
| All rows | 82 | 82 |

## Rows with a changed state or blocker

### Row 16: AT3-1_m1_t1
Before: `r6/marks/out/pcd53/PHASE24-PATH-6.tsv:16` gave “PAB68 _h3 mask mend passed; HBA _h3 bare NOT JUDGED (9/0/3/0)”. Blocker: No proved unexposed seat established; no dispatch or look approval.
Now: “PAB68 _h3 mask mend passed; HBA _h3 bare NOT JUDGED (9/0/3/0)”. Blocker: No proved unexposed seat established; no dispatch or look approval. The limited a2 replay preserves the same native baseline (25/139284 U, 0/134912 B); it does not supply the complete definition 07 proof.
Evidence: r6/marks/briefs/dec01_p24/HBA-P24-9_sent.txt:4–18; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0732AM-horse_builder_a-HBA-P24-9-received.txt:2–7; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0734AM-horse_builder_a-HBA-P24-9-handin.txt:2–7,17–20; r6/kit/ROOT-PICKS-376-ON.md:85; r6/marks/out/pab68/PAB68-ROWS16-19.md:6–15; r6/marks/inbox/ROOT-CHECK-x_ldb_P24_4_row16_bare_h3.tsv:1–8; r6/marks/inbox/x_hba_P24_8_row16/HBA-P24-8-CHECK.md:9–12,39–59; r6/marks/briefs/dec01_p24/PCD53_sent.txt:16–24. HBA-P24-9 order, receipt and hand-in filed; pick 424 unchanged. No insert identity or follow-on calibration disclosed.

### Row 32: AT4-3_m1_t1
Before: `r6/marks/out/pcd53/PHASE24-PATH-6.tsv:32` gave “read by a second hand”. Blocker: Whole-mask route not ordered; older read and later Queue C generations are not interchangeable.
Now: “New _r1 masks resolved; paint order drafted, not issued”. Blocker: Old mark under unsupported stays on parent; second-stage clear-floor proof failed. No paint dispatch for this new set verified at the cutoff.
Evidence: r6/marks/inbox/x_lda_P24_10_row32/LDA-P24-10 AT4-3_m1_t1.tsv:2–6; r6/marks/inbox/x_hba_P24_10_row32/HBA-P24-10 AT4-3_m1_t1.tsv:2–7; r6/marks/inbox/x_hba_P24_11_row32/HBA-P24-11 AT4-3_m1_t1.tsv:2–6; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0827AM-look_developer_a-LDA-P24-10-job1-row32-handin.txt:2–14; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0826AM-horse_builder_a-HBA-P24-10-job1-row32-handin.txt:2–15; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0853AM-horse_builder_a-HBA-P24-11-job1-row32-handin.txt:2–20; r6/marks/briefs/dec01_p24/PCD55_sent.txt:7,10,14; /home/user/workspace/r6/marks/out/pcd55/PAINT-ORDER-32-AT4-3_m1_t1.txt:1–12. Ordered stages and acknowledgments: r6/marks/briefs/dec01_p24/LDA-P24-10_sent.txt:6,13–15; r6/marks/briefs/dec01_p24/HBA-P24-10_sent.txt:6,13–15; r6/marks/briefs/dec01_p24/HBA-P24-11_sent.txt:6–29; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0818AM-look_developer_a-LDA-P24-10-received.txt:2–3; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0818AM-horse_builder_a-HBA-P24-10-received.txt:2–5; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0846AM-horse_builder_a-HBA-P24-11-received.txt:2

### Row 33: AT4-3_m2_t1
Before: `r6/marks/out/pcd53/PHASE24-PATH-6.tsv:33` gave “read by a second hand”. Blocker: Whole-mask route not ordered; older read and later Queue C generations are not interchangeable.
Now: “New _r1 masks resolved; paint order drafted, not issued”. Blocker: Old mark under unsupported stays on parent; second-stage clear-floor proof failed. No paint dispatch for this new set verified at the cutoff.
Evidence: r6/marks/inbox/x_lda_P24_10_row33/LDA-P24-10 AT4-3_m2_t1.tsv:2–6; r6/marks/inbox/x_hba_P24_10_row33/HBA-P24-10 AT4-3_m2_t1.tsv:2–7; r6/marks/inbox/x_hba_P24_11_row33/HBA-P24-11 AT4-3_m2_t1.tsv:2–6; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0829AM-look_developer_a-LDA-P24-10-job2-row33-handin.txt:2–14; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0829AM-horse_builder_a-HBA-P24-10-job2-row33-handin.txt:2–15; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0857AM-horse_builder_a-HBA-P24-11-job2-row33-handin.txt:2–20; r6/marks/briefs/dec01_p24/PCD55_sent.txt:7,10,14; /home/user/workspace/r6/marks/out/pcd55/PAINT-ORDER-33-AT4-3_m2_t1.txt:1–12. Ordered stages and acknowledgments: r6/marks/briefs/dec01_p24/LDA-P24-10_sent.txt:6,13–15; r6/marks/briefs/dec01_p24/HBA-P24-10_sent.txt:6,13–15; r6/marks/briefs/dec01_p24/HBA-P24-11_sent.txt:6–29; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0818AM-look_developer_a-LDA-P24-10-received.txt:2–3; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0818AM-horse_builder_a-HBA-P24-10-received.txt:2–5; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0846AM-horse_builder_a-HBA-P24-11-received.txt:2

### Row 34: AT4-3_m3_t1
Before: `r6/marks/out/pcd53/PHASE24-PATH-6.tsv:34` gave “read by a second hand”. Blocker: Whole-mask route not ordered; older read and later Queue C generations are not interchangeable.
Now: “New _r1 masks resolved; paint order drafted, not issued”. Blocker: Old mark under unsupported stays on parent; second-stage clear-floor proof failed. No paint dispatch for this new set verified at the cutoff.
Evidence: r6/marks/inbox/x_lda_P24_10_row34/LDA-P24-10 AT4-3_m3_t1.tsv:2–6; r6/marks/inbox/x_hba_P24_10_row34/HBA-P24-10 AT4-3_m3_t1.tsv:2–7; r6/marks/inbox/x_hba_P24_11_row34/HBA-P24-11 AT4-3_m3_t1.tsv:2–6; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0833AM-look_developer_a-LDA-P24-10-job3-row34-handin.txt:2–14; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0833AM-horse_builder_a-HBA-P24-10-job3-row34-handin.txt:2–15; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0900AM-horse_builder_a-HBA-P24-11-job3-row34-handin.txt:2–20; r6/marks/briefs/dec01_p24/PCD55_sent.txt:7,10,14; /home/user/workspace/r6/marks/out/pcd55/PAINT-ORDER-34-AT4-3_m3_t1.txt:1–12. Ordered stages and acknowledgments: r6/marks/briefs/dec01_p24/LDA-P24-10_sent.txt:6,13–15; r6/marks/briefs/dec01_p24/HBA-P24-10_sent.txt:6,13–15; r6/marks/briefs/dec01_p24/HBA-P24-11_sent.txt:6–29; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0818AM-look_developer_a-LDA-P24-10-received.txt:2–3; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0818AM-horse_builder_a-HBA-P24-10-received.txt:2–5; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0846AM-horse_builder_a-HBA-P24-11-received.txt:2

### Row 38: AT21-4_m1_t1
Before: `r6/marks/out/pcd53/PHASE24-PATH-6.tsv:38` gave “read by a second hand”. Blocker: Whole-mask route not ordered; older read and later Queue C generations are not interchangeable.
Now: “New _r1 masks resolved; no paint order verified”. Blocker: No paint dispatch on the resolved set verified. The witness-clear rule failed; 10490 old-mark px under unsupported stay.
Evidence: r6/kit/redraw/inbox/x_mail_dec2/MAIL-0950AM-look_developer_a-LDA-P24-11-job1-row38-handin.txt:2–16; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0956AM-horse_builder_a-HBA-P24-12-job1-row38-handin.txt:2–20; r6/marks/briefs/dec01_p24/PCD55_sent.txt:8,10; r6/kit/redraw/inbox/x_mail_dec2/MAIL-1027AM-horse_builder_a-HBA-P24-13-job1-row38-handin.txt:2–28; r6/marks/inbox/x_hba_P24_13_row38/HBA-P24-13 AT21-4_m1_t1.tsv:2–6; r6/marks/briefs/dec01_p24/HBA-P24-13_sent.txt:12,19,22. Stage one: r6/marks/inbox/x_lda_P24_11_row38 (_w1) and r6/marks/inbox/x_hba_P24_12_row38 (_f1); orders and receipts: r6/marks/briefs/dec01_p24/LDA-P24-11_sent.txt:6,13–15; r6/kit/redraw/sent/LDA-P24-11-A_sent.txt:5–10; r6/marks/briefs/dec01_p24/HBA-P24-12_sent.txt:6,13–15; r6/kit/redraw/sent/HBA-P24-12-A_sent.txt:4–10; r6/marks/briefs/dec01_p24/HBA-P24-13_sent.txt:4–22,45; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0942AM-look_developer_a-LDA-P24-11-receipt-stop.txt:2–8; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0947AM-horse_builder_a-HBA-P24-12-receipt.txt:2–6; r6/kit/redraw/inbox/x_mail_dec2/MAIL-1012AM-horse_builder_a-HBA-P24-12-A-receipt.txt:2; r6/kit/redraw/inbox/x_mail_dec2/MAIL-1013AM-horse_builder_a-HBA-P24-12-A-one-point.txt:2–8; r6/kit/redraw/inbox/x_mail_dec2/MAIL-1020AM-horse_builder_a-HBA-P24-13-receipt.txt:2; PCD55 at 10:27:12 had stage two not in; the hand-in recorded thereafter updates the filed state.

### Row 39: AT22-4_m1_t1
Before: `r6/marks/out/pcd53/PHASE24-PATH-6.tsv:39` gave “read by a second hand”. Blocker: Whole-mask route not ordered; older read and later Queue C generations are not interchangeable.
Now: “New _r1 masks resolved; no paint order verified”. Blocker: No paint dispatch on the resolved set verified. The witness-clear controls passed; 37994 old-mark px still lie under unsupported and stay.
Evidence: r6/kit/redraw/inbox/x_mail_dec2/MAIL-0954AM-look_developer_a-LDA-P24-11-job2-row39-handin.txt:2–16; r6/kit/redraw/inbox/x_mail_dec2/MAIL-1012AM-horse_builder_a-HBA-P24-12-job2-row39-handin.txt:2–20; r6/marks/briefs/dec01_p24/PCD55_sent.txt:8,10; r6/kit/redraw/inbox/x_mail_dec2/MAIL-1032AM-horse_builder_a-HBA-P24-13-job2-row39-handin.txt:2–28; r6/marks/inbox/x_hba_P24_13_row39/HBA-P24-13 AT22-4_m1_t1.tsv:2–6; r6/marks/briefs/dec01_p24/HBA-P24-13_sent.txt:12,19,22. Stage one: r6/marks/inbox/x_lda_P24_11_row39 (_w1) and r6/marks/inbox/x_hba_P24_12_row39 (_f1); orders and receipts: r6/marks/briefs/dec01_p24/LDA-P24-11_sent.txt:6,13–15; r6/kit/redraw/sent/LDA-P24-11-A_sent.txt:5–10; r6/marks/briefs/dec01_p24/HBA-P24-12_sent.txt:6,13–15; r6/kit/redraw/sent/HBA-P24-12-A_sent.txt:4–10; r6/marks/briefs/dec01_p24/HBA-P24-13_sent.txt:4–22,45; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0942AM-look_developer_a-LDA-P24-11-receipt-stop.txt:2–8; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0947AM-horse_builder_a-HBA-P24-12-receipt.txt:2–6; r6/kit/redraw/inbox/x_mail_dec2/MAIL-1012AM-horse_builder_a-HBA-P24-12-A-receipt.txt:2; r6/kit/redraw/inbox/x_mail_dec2/MAIL-1013AM-horse_builder_a-HBA-P24-12-A-one-point.txt:2–8; r6/kit/redraw/inbox/x_mail_dec2/MAIL-1020AM-horse_builder_a-HBA-P24-13-receipt.txt:2; PCD55 at 10:27:12 had stage two not in; the hand-in recorded thereafter updates the filed state.

### Row 41: AT22-5_m1_t1
Before: `r6/marks/out/pcd53/PHASE24-PATH-6.tsv:41` gave “read by a second hand”. Blocker: Whole-mask route not ordered; older read and later Queue C generations are not interchangeable.
Now: “New mask order declined by both proposed hands; no new set”. Blocker: No replacement dispatch verified at cutoff. Prior HBB and Queue C readings are not a new whole-mask disposition.
Evidence: r6/marks/briefs/dec01_p24/LDA-P24-11_sent.txt:6,15; r6/marks/briefs/dec01_p24/HBA-P24-12_sent.txt:6,15; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0942AM-look_developer_a-LDA-P24-11-receipt-stop.txt:6; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0947AM-horse_builder_a-HBA-P24-12-receipt.txt:4–6; r6/kit/redraw/sent/LDA-P24-11-A_sent.txt:8; r6/kit/redraw/sent/HBA-P24-12-A_sent.txt:8; r6/marks/briefs/dec01_p24/PCD55_sent.txt:9. Row 83 links to 41, not a second issue. Prior-work evidence and fresh generation stay separate.

### Row 69: AT5-2_m7_t2
Before: `r6/marks/out/pcd53/PHASE24-PATH-6.tsv:69` gave “HBA stage two resolved _r1; root MEASURED footprint 53779 px”. Blocker: No paint order established; held near-black floor/body boundary is not proved by runner v2.
Now: “Bare _r1_t1 checked; PAB75 a/b passed, c measured not judged, d not judged”. Blocker: Held box order said paint none; hand-in/check records all 39 in-footprint px changed and 99 outside unchanged; root let take stand (PAB75 sent :13). d: origin of shadow UNKNOWN, [664,542,800,592), 2243 px. c is not judged; look and page admission not recorded as approved.
Evidence: r6/marks/briefs/dec01_p24/LDB-P24-6_sent.txt:6–20; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0725AM-look_developer_b-LDB-P24-6-received.txt:2; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0733AM-look_developer_b-LDB-P24-6-row69-step7-stop.txt:2,13–28; r6/marks/briefs/dec01_p24/LDB-P24-7_sent.txt:6–7,9–15; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0739AM-look_developer_b-LDB-P24-7-received.txt:2; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0746AM-look_developer_b-LDB-P24-7-row69-handin.txt:9–20; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0802AM-painter_ab-PAB75-job1-row69-handin.txt:4–14; r6/marks/briefs/dec01_p24/PAB75_sent.txt:8–28; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0756AM-painter_ab-PAB75-received.txt:2–5; r6/kit/redraw/sent/PAB76_sent.txt:6,8. Stop/no picture → held-box order without mask mend → take + independent PAB75 hand-in. PAB76 calls it closed for reader and routes as read, not a look approval.

### Row 70: AT5-2_m8_t2
Before: `r6/marks/out/pcd53/PHASE24-PATH-6.tsv:70` gave “HBA stage two resolved _r1; root MEASURED footprint 61010 px”. Blocker: No paint order established; held near-black floor/body boundary is not proved by runner v2.
Now: “Bare _r1_t1 checked; PAB75 a/b/d passed, c measured not judged”. Blocker: No look approval or substitution inferred. Whole raw was on maker’s transient disk at the hand-in; shared whole raw UNKNOWN. Deleted first not-proved check only survives as the PAB75 mail; root explicitly retained proved rerun and ordered no remake.
Evidence: r6/marks/briefs/dec01_p24/LDA-P24-8_sent.txt:6–22; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0725AM-look_developer_a-LDA-P24-8-received.txt:2; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0743AM-look_developer_a-LDA-P24-8-row70-handin.txt:2–21; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0804AM-painter_ab-PAB75-job2-row70-handin.txt:4–18; r6/marks/briefs/dec01_p24/LDA-P24-9_sent.txt:4–15; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0811AM-look_developer_a-LDA-P24-9-receipt.txt:2; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0812AM-look_developer_a-LDA-P24-9-handin.txt:4–17; r6/marks/briefs/dec01_p24/PAB75_sent.txt:8–28; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0756AM-painter_ab-PAB75-received.txt:2–5; r6/kit/redraw/sent/PAB76_sent.txt:6,8. Paint, independent check and used-crop hand-in; PAB76 closes the read and routes as read.

### Row 83: AT22-5_m1_t1
Before: `r6/marks/out/pcd53/PHASE24-PATH-6.tsv:83` gave “read by a second hand”. Blocker: No separate bin or work order. Owning still: AT114-3 / AT22-5_m1_t1. Whole-mask route not ordered; older read and later Queue C generations are not interchangeable.
Now: “New mask order declined by both proposed hands; no new set”. Blocker: No replacement dispatch verified at cutoff. Prior HBB and Queue C readings are not a new whole-mask disposition.
Evidence: r6/marks/briefs/dec01_p24/LDA-P24-11_sent.txt:6,15; r6/marks/briefs/dec01_p24/HBA-P24-12_sent.txt:6,15; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0942AM-look_developer_a-LDA-P24-11-receipt-stop.txt:6; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0947AM-horse_builder_a-HBA-P24-12-receipt.txt:4–6; r6/kit/redraw/sent/LDA-P24-11-A_sent.txt:8; r6/kit/redraw/sent/HBA-P24-12-A_sent.txt:8; r6/marks/briefs/dec01_p24/PCD55_sent.txt:9. Row 83 links to 41, not a second issue. Prior-work evidence and fresh generation stay separate.

## Scope and gaps
The record cutoff is the checked Phase 24 sent trail in `r6/marks/briefs/dec01_p24/` and `r6/kit/redraw/sent/`, plus related hand-ins and receipts in `r6/kit/redraw/inbox/x_mail_dec2/`. PAB76 line 6 is included for its PAB75 closure; PAB77–79 and KBA-REDRAW orders are kit/filing/cutter threads, not row-state changes. No generic disk instruction or private proof case was promoted to a picture state.
No STEP/footprint or page file was modified. Earlier outcomes remain where no later row-specific document changes them. UNKNOWN means the scoped file/decision is not established, not that it never happened.
