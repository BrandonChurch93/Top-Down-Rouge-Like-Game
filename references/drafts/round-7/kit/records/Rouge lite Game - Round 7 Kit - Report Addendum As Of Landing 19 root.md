# Rouge lite Game - Round 7 Kit - Report Addendum As Of Landing 19 (root)

Written by root (the reference chat) by code, clock read 3:55:48 AM MT, Wed Dec 2 2026, for Project Planner's snapshot. It is an addendum to the landed "Rouge lite Game - Round 7 Kit - Final Report As Of Landing 16 painter_ab.md" and does not replace it: it says what main holds as of landing 19 (c672ecd2beece7fd2edb0c391d01dc02f809797a). painter_ab's full report as of landing 19 follows in a later landing, after root's check.

Nothing here is Brandon's rule or an approval. Project Planner (STATED, his ruling in KIT-RULINGS-2.md): "A count is not an approval, and only Brandon approves a look." Root's working picks are picks, not approvals. MEASURED means measured by this tool (mk_addendum20.py, landed beside this page) unless a name is given; STATED means the named hand's words; UNKNOWN is said where it holds.

## 1. The parts data on main (MEASURED)

- references/kit/parts/kit_parts_status.tsv on main at landing 19: 314,977 B, sha256 9a10728aa5534d3c52f0d0fcaff2d22d017a9f3e98582444f87f1b1c39f3afb9, parts data revision 18; byte-equal to the copy the tool reads.
- 258 rows: passed 42, fault 48, not judged 168.
- Of them the 171 redraw rows: passed 0, fault 17, not judged 154. The other 87 rows (the K cuts): passed 42, fault 31, not judged 14.
- Against the same table at landing 16 (648b68ffcd19358588fdbe2100327dd262a33bb3; 314,249 B, sha256 97e503e5e194e4fcb13dc6d8e2a465d34039e92880f53630a931a2632ef15866, revision 17): the same 258 rows by part, state and variant; 1 row differs, plaque.land (plaque, redraw), in its sha256, bytes and words (Mend 3); 0 rows changed bin.

## 2. K01 to K31 as of landing 19

The bins are carried from the landed report as of landing 16, word for word. They stand as of landing 19 because no parts row changed bin since (section 1) and painter_cd's ledger pass 16 moved no entry bin (section 3). Passed 6, fault 10, not judged 15. Six of the not judged are numbers with no picture (K10, K11, K12, K16, K25, K27). Each fault and each open question is shown in the landed report's own words in the Data table beside this page (column "why, with whose").

| K | bin | K cut rows: passed / fault / not judged | owes a cutter measure in the report's nine | in the cutter's list of composed reads owed |
|---|---|---|---|---|
| K01 | fault | 0 / 1 / 0 | no | yes |
| K02 | not judged | 1 / 2 / 1 | yes | yes |
| K03 | not judged | 4 / 0 / 1 | yes | yes |
| K04 | passed | 2 / 0 / 0 | no | no |
| K05 | passed | 1 / 0 / 0 | no | no |
| K06 | not judged | 0 / 1 / 1 | yes | yes |
| K07 | not judged | 0 / 1 / 1 | yes | yes |
| K08 | fault | 2 / 4 / 0 | no | no |
| K09 | passed | 4 / 0 / 0 | no | no |
| K10 | not judged | - | no | no |
| K11 | not judged | - | no | no |
| K12 | not judged | - | no | no |
| K13 | fault | 0 / 2 / 0 | no | no |
| K14 | fault | 2 / 2 / 0 | no | no |
| K15 | fault | 2 / 2 / 0 | no | no |
| K16 | not judged | - | no | no |
| K17 | not judged | 2 / 1 / 2 | yes | yes |
| K18 | fault | 5 / 0 / 1 | no | yes |
| K19 | passed | 2 / 0 / 0 | no | no |
| K20 | not judged | 1 / 0 / 1 | yes | yes |
| K21 | not judged | 0 / 1 / 1 | yes | yes |
| K22 | fault | 0 / 2 / 0 | no | yes |
| K23 | fault | 0 / 2 / 0 | no | no |
| K24 | fault | 3 / 2 / 0 | no | no |
| K25 | not judged | - | no | no |
| K26 | fault | 7 / 1 / 0 | no | no |
| K27 | not judged | - | no | no |
| K28 | passed | 1 / 0 / 0 | no | no |
| K29 | not judged | 1 / 0 / 3 | yes | yes |
| K30 | not judged | 0 / 7 / 2 | yes | yes |
| K31 | passed | 2 / 0 / 0 | no | no |

A K bin is not the count of its rows: the landed report bins a K by its open question or its named fault, and this page does not derive it again.

## 3. The redraw entries and ledger pass 16

- The landed report as of landing 16 (built on ledger pass 15): 136 redraw entries, passed 0, fault 15, not judged 121.
- painter_cd, ledger pass 16 (PCD-REDRAW-41, 3:49 AM MT, Dec 2; STATED by him, his files' sha256 MEASURED by root): "Entries (passed / fault / not judged): 0 / 15 / 121; 112 landed / 24 not." "No entry bin changed." "No new blind evidence; JR20 remains a line, not a reading." And in his closing mail of 3:51 AM MT: "By landed ownership: 112 = 0 passed / 13 fault / 99 not judged; 24 not landed = 0 / 2 / 22."
- His five files (the ledger pass 16 table, sha256 2aec0915f7f8dec012e843b399abbd59adc56d65500cf3486c35959a75a7214a, and page, sha256 e056b2700e0539c689aa42870db9fc1274ecf68f02fe4ecb3d38f61fcc64fcd2, his result, his table of composed reads owed and his builder) are not in this landing: they land with painter_ab's full report in the next one. Ledger pass 15, landed with R17B, stays as it is.

## 4. Takes on main that are not in the parts list

Eight drafts, landed under references/drafts/round-7/kit/ by landings 17 and 18: panel.gold Take A, Take B, Take B2, Take C and Take C2; slot.hud.final Take 2 at 440 px; the Dread floor (a crop of the landed track); the trigger cap with a plain run, Take 1. None has a row in the parts data, and none moves a bin. Project Planner, Mail 22, point 4 (STATED): "An owed measure is read on the picture my composer lays, and on no other. A pilot take that the composer does not lay keeps its reading as history and moves no bin." The cutter's readings of them were made on his own scratch lays and are history; his words on each are in the commit messages of landings 17 and 18 and in his records on main.

## 5. Composed reads still owed: two lists, side by side, not settled

- The landed report as of landing 16, under "The nine K that owe a cutter measure": K02, K03, K06, K07, K17, K20, K21, K29, K30.
- The cutter, KBA-REDRAW-61, 3:20 AM MT, Dec 2 (on main as records/"Rouge lite Game - Round 7 Kit Answers On Planner Mail 30 Cutter Mail KBA-REDRAW-61 Hand-in.txt"), section 03 (STATED): "In my filed records, these composed reads are still owed. The hold is evidence and support, not a bin move." Twelve K numbers: K01, K02, K03, K06, K07, K17, K18, K20, K21, K22, K29, K30. His list holds the report's nine and adds K01, K18 and K22.
- Three names apart, in his words (STATED): "`panel.gold` still needs real layout joins, rivet/ink clearance and off-state contrast; `slot.hud.final` needs the composed ground, well, overlays and fringe at actual sizes; `cap.trigger.wide` needs the real placed prompt and joins, including Remap iPad if used. My records do not bind these as replacements for numbered standing cuts. The trigger's K17 `key.wide` row is a size guide, not that binding."
- The two lists were written for different questions at different clocks; root settles neither by count. painter_cd's table lays them side by side for each K in the records' own words; his nine and twelve equal the sets read here (MEASURED). The cutter's words for each K are in the Data table beside this page.

## 6. What is on main since landing 16 (MEASURED through the repo's API)

| what | commit | when | files | first line of its message |
|---|---|---|---|---|
| R17A | ccb7300ff3b87616deca41db7396a1421ff0feb9 | Dec 1, 7:05:16 PM MT | 4 | Round 7 kit records landing: the cutter's K17 proposal, his make-ready note for the nine K measures, his six-source comparison and his KBA-REDRAW-49 answers |
| R17B | c34d1c64d9b91a2f1b6c615724cc0854780b3b8c | Dec 1, 7:41:56 PM MT | 30 | Round 7 kit reports landing: the final report as of landing 16 (draft 21), the path to done, ledger pass 15 and the second hand's checks |
| Project Planner's, not a root landing | 224b12a0a46a2628e2ea2f03001c6d1cb43ff175 | Dec 1, 9:00:49 PM MT | 170 | Round 7 compose: the K measure record of round 2 (how large each piece of the nine K pictures is laid) |
| Landing 17 | 3309ae6afaacc27df5540b71e780d8aef8cc60b0 | Dec 1, 9:39:41 PM MT | 31 | Kit landing 17: panel.gold again, five takes (the raws, what the makers were handed, their records, the cutter's cuts, readings and mails) |
| Landing 18 | 10fbe75044f7508af3fc311b3a5f17337112694a | Dec 1, 10:19:17 PM MT | 50 | Kit landing 18: the panel.gold scratch lays and sheet; slot.hud.final at 440 px, the Dread floor, the trigger cap with a plain run; the cutter's check of the K measure record |
| Project Planner's, not a root landing | 7c40ba5901be3d8dbf9de9e0921a4d1c745c410c | Dec 2, 1:05:15 AM MT | 21 | Round 7 compose: ten scratch lays of release 6 for the cutter's adapter proofs |
| Project Planner's, not a root landing | fd26dcc9708ea0d11e865ea0145dc9f0159ac8d1 | Dec 2, 2:00:30 AM MT | 19 | Round 7 compose: the ten scratch lay records again, with their cases, support and the cutter's fields table |
| Project Planner's, not a root landing | c48d04576347d6894879f053790d72595a2ba8e2 | Dec 2, 2:04:31 AM MT | 300 or more (the API lists 300) | Round 7 compose: the second K measure record, on round 3 |
| Project Planner's, not a root landing | 833d94abc24bceee2670463ee26954c5af311a96 | Dec 2, 2:12:57 AM MT | 4 | Round 7 compose: the four round 2 layouts the panel.gold lay records name |
| Mend 3 | 4dae2c7efe2bb9baf2f46c0354f7788a1d632b5e | Dec 2, 2:43:56 AM MT | 9 | Kit landing: parts data revision 18, Redraw Mend 3 (row 0 of the land plaque cleared; painter_ab plan, DRYRUN-checked) |
| Landing 19 | c672ecd2beece7fd2edb0c391d01dc02f809797a | Dec 2, 3:35:26 AM MT | 43 | Kit landing 19: records only (the cutter's KBA-REDRAW-56 to 61, painter_ab's edge test, Project Planner's Mails 26 to 30; painter_ab plan, DRYRUN-checked) |

Landings 17, 18 and 19 and R17A and R17B add records, raws, readings and proofs under references/drafts/round-7/kit/ and change no parts data. Mend 3 replaces one picture at its own path (the land plaque, row 0 cleared by code) and carries parts data revision 18.

## 7. What is open

- Brandon's: which of the three PACKS door icons stands (Take A, a saddle pack; Take B, a tied bundle; Take C, a fan of cards). Asked in root's statuses; not answered at this clock. No look in the kit is approved; references/approved/ is untouched.
- Project Planner's: the lays. An owed measure is read on his composer's lay alone (section 4). His Mail 30, point 6 (STATED): "The plan names the kit as it stands on main at my snapshot. What lands on main after that is the build chat's to take."
- The desk's: painter_ab handed in his full report and Path To Done as of landing 19, on ledger pass 16, at 3:54 AM MT, Dec 2 (PAB-REDRAW-42). Root's check and their landing follow this page.

