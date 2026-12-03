# PCD62 | Check packs as issued: 26, 28, 23

MEASURED: compared the issued Phase A lists with the PCD61 drafts, the listed archive members with the filed attachment bytes, and those bindings against the Stage 1 scripts. Held witnesses were verified by the receiving hands, as stated in the receipts. No Stage 2 painter record is a prerequisite for the independent check. Stage 2 compares records; it does not rerun the painter.

## Files read outside the three pack categories

- **26:** No missing pre-existing input for either assigned stage. The checker generates one local input before measuring, listed below.
- **28:** No missing input for either assigned stage.
- **23:** No missing input for either assigned stage.

| Row | File outside Phase A, held witnesses and Phase B | Bytes | SHA-256 | Read and stage | Exposes painter result? |
|---|---|---:|---|---|---|
| 26 | r6/marks/inbox/x_kba_P24_7_row26_s1/CONTROL-FREEZE.md | 8939 | 95f8405deece4bcc3dc38cef535897e3a8d3aa34e3117355232c8204596ee08a | Stage 1: checker writes and seals it, then p24_7.py:324,432 verifies it before measuring. CHECK-ORDER-26.txt:9 calls for this checker-owned output. Not a missing attachment. | No |

| Row | Issued / held / withheld | Script reads and pack coverage |
|---|---|---|
| 26 | r6/marks/briefs/dec01_p24/KBA-P24-7_sent.txt:34–47; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0349PM-knight_builder_a-KBA-P24-7-received.txt:2; r6/marks/out/pcd61/CHECK-ORDER-26.txt:61–65 | r6/marks/inbox/x_kba_P24_7_row26_s1/p24_7.py:293–321 reads the six Phase A files (take, parent, key, realized selector, mask and runner zips) and the four held witnesses. Both reg.json and code/c14_reg.py and code/c14_cfg_reg.py are inside the runner; all eleven named selectors are inside the mask zip. HBA's report, source counts, run script and freeze are held for Stage 2. |
| 28 | r6/marks/briefs/dec01_p24/HBA-P24-18_sent.txt:34–47; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0350PM-horse_builder_a-HBA-P24-18-received.txt:6–12,16; r6/marks/out/pcd61/CHECK-ORDER-28.txt:61–64 | r6/marks/inbox/x_hba_P24_18_row28_s1/hba_p24_18_check.py:7–24,93–100 uses the sent take, parent, key, realized selector, both zips and the four held witnesses. Reg, code/c13_reg.py, code/c13_cfg_reg.py and v1_set/SUMS_at_move.txt are carried inside the runner; hba_p24_18_diag.py:18–19 reads reg_v1.json in that same runner. HBB's report, source counts and script are held for Stage 2. |
| 23 | r6/marks/briefs/dec01_p24/LDA-P24-18_sent.txt:34–48; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0352PM-look_developer_a-LDA-P24-18-received.txt:8–16; r6/marks/out/pcd61/CHECK-ORDER-23.txt:64–67 | r6/marks/inbox/x_lda_P24_18_row23_s1/c18_measure_frozen.py:12–23,34–49,69–83 and c18_addendum_guards.py:5–14 read only Phase A objects/members and held witnesses. Every selector used by either script is in one of the two sent selector archives; reg/REG.json and p24_5.py are inside the proof zip. LDB's report, source counts and script are held for Stage 2. |

The row 26/28 check reads the renderer function and config, not the historical top-level import environment. The original code would on literal import read an absolute-path parent and old_mark_dec/body_matte_d2 (runner code/c14_reg.py and code/c13_reg.py:4–8,20–21). The parent is in Phase A; the mask bytes are supplied under old_mark_ir1 and body_matte_ir1 (PCD61 binding lists; compare LDA-P24-14_sent.txt and LDA-P24-13_sent.txt:28,37). Neither reproduction of these old filenames nor a full historical registration rerun is a check step. Do not execute a held painter script merely to compare its account.

Receipt difference: HBA line 8 printed m8_t1 as 619,440 B, 4514b02b…7572df573; the order line 44 says 619440 B, SHA-256 4514b02b6d5f9d5efd08ad8abcdb13ade7cfcc6518664d1c7cd221ccc37314e6. They disagree on the printed suffix; the receipt's m8_t2 suffix on line 9 matches the order line 45. The HBA receipt's assertion of verification is STATED, not an independent measurement of the files in the hand's folder. Keep the order's full hash as the binding.

## Receipt wording and forwarding drafts

| Hand / words | Defined where | Extent |
|---|---|---|
| KBA / exact cubic path | CHECK-ORDER-26.txt:11; KBA-P24-7_sent.txt:25; LDA-P24-14 runner.zip!reg.json, code/c14_reg.py:9–15, code/c14_cfg_reg.py:6–8 | Yes for the floating renderer: recorded uniform transform, Gaussian prefilter, inverse pixel-center coordinate path, cubic order 3 and nearest mode. The floating renderer alone does not establish a byte conversion or prove a valid tap guard. |
| KBA / filed mask names | KBA-P24-7_sent.txt:25,39; CHECK-ORDER-26.txt:47–57 and the sent mask zip | Exact members are in Phase A; recipient prose does not spell out the E filename. E is AT97-1_m4_c_t1_paint_fp_ir1.png; K baseline is AT97-1_m4_c_t1_will_be_keyed_ir1.png. The per-source eligible masks are not individually E. |
| LDA / a2 | CHECK-ORDER-23.txt:14; LDA-P24-18_sent.txt:28 | Bin specified; no a2 test defined. |
| LDA / scope guards and guards | CHECK-ORDER-23.txt:11,13,49–60; LDA-P24-18_sent.txt:25,27,39–40; c18_measure_frozen.py:38–42,77; c18_addendum_guards.py:9–14 | Named and delivered but no single exhaustive union defined by recipient text. Keep native exclusions and historical K separate. Parent terminal, feather and shadow and source-specific occlusion/shadow/invalid members have distinct scopes. The filed script's guard union is its diagnostic; a donor-specific guard is not a blanket parent veto. |
| LDA / E | CHECK-ORDER-23.txt:11,55; LDA-P24-18_sent.txt:25,39; c18_measure_frozen.py:37–39 | Exact native paint_fp_ir1 member is E, not an individual eligible donor map, nor the realized selector. |
| LDA / unpainted shadow | CHECK-ORDER-23.txt:11,16; LDA-P24-18_sent.txt:25,30,40; KBA-P24-5-selectors-ir1.zip members hold_parent_shadow_not_bare.png, parent_shadow.png, and *_witness_shadow.png | Recipient text gives the category but does not define a composite. The held-parent selector is distinct from general parent shadow and each donor shadow. The filed c18_measure_frozen.py:42 used a diagnostic union of parent shadow and hold-parent; c18_addendum_guards.py:9–14 reports selectors separately. |
| HBA / none | MAIL-0350PM-horse_builder_a-HBA-P24-18-received.txt:16 | No unexplained word raised; STATED only, not a result or approval. |

**For KBA-P24-7:** E is AT97-1_m4_c_t1_paint_fp_ir1.png; baseline K is AT97-1_m4_c_t1_will_be_keyed_ir1.png. The named native guard and per-source eligibility maps have separate roles. The Phase A runner's reg.json, code/c14_reg.py:9–15 and code/c14_cfg_reg.py:6–8 specify the float render. Use the function with its recorded parameters/configuration, not its old absolute-path import. If byte conversion or support cannot be independently established, leave that test not judged. Keep the Stage 1 seal unchanged.

**For LDA-P24-18:** E is AT97-1_m1_c_t1_paint_fp_ir1.png, not a per-source eligible map. Keep K and the named native exclusions separate, reporting parent terminal/feather/shadow and witness-specific selector guards for their own roles only. For the unpainted parent-shadow hold use hold_parent_shadow_not_bare.png; parent_shadow.png and donor shadow masks are separate diagnostics. No a2 test is defined; keep it not judged. Preserve your Stage 1 seal and distinguish any later scope clarification from the filed result.

**For HBA-P24-18:** No receipt wording clarification to route. The Phase B comparison stays after the independent lock.
