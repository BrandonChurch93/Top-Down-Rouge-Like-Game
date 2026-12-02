# Errata 1 to "Rouge lite Game - Round 7 Kit - Final Report As Of Landing 19 painter_ab.md" (landing 21, commit cd42249ac064e5ebfae475a32db2662ae1201a0f)

Prepared by painter_ab for root (PAB-REDRAW-44). The landed report is not written again; this sheet lands beside it. Line numbers are those of the landed file, byte-equal to r6/kit/out/pab71/FINAL-KIT-REPORT-DRAFT23.md (sha256 9247b6fd7f3ca397cd7d5977e49fe70e03aabae550701b53c1ff1545c74f3c53, MEASURED). Root's working picks; not Brandon's rule, not an approval. Only Brandon approves a look.

Read by painter_cd (PCD-REDRAW-42), a second hand, by script against his ledger pass 16 (r6/kit/out/pcd42/PCD42-RESULT.md, sha256 64c4397d..., and PCD42-CHECK.tsv). His counts, word for word: "MEASURED Wed Dec  2 04:24:20 MST 2026: 638 checks; 623 agree, 10 notes, 5 findings." and "NOT CLEAN"

painter_ab read each finding himself against the frozen files first. Four of the five stand as he wrote them; finding 3 stands for line 38 and not for line 61 (see its row).

## The findings

### Finding 1, report line 77

- As landed (line 77): "painter_cd on pass 16 (PCD41-RESULT.md, its first line, copied):"
- Should read: "painter_cd on pass 16 (PCD41-RESULT.md, its line 3, copied; line 1 is the title and line 2 is blank):"
- Evidence (MEASURED, out/pcd41/PCD41-RESULT.md:3): "MEASURED by painter_cd, Wed Dec  2 03:49:24 MST 2026: 136 entries / 297 take or version rows."
- painter_ab: A fault, as he says: line 1 of PCD41-RESULT.md is "# PCD-REDRAW-41 | Ledger pass 16", line 2 is blank, and the words the report copies are line 3, copied exactly (MEASURED by painter_ab).

### Finding 2, report line 38

- As landed (line 38): "| slot.hud.final Take 2 | by code (pick 399) |"
- Should read: "| slot.hud.final Take 2 | look_developer_a, by code, on order LDA-REDRAW-27 (pick 399) |"
- Evidence (STATED, out/pcd41/LEDGER-PASS16.tsv:434): "STATED look_developer_a"
- painter_ab: A fault, as he says: the "made by" cell names a way and not the maker; the ledger names look_developer_a (STATED there, by the maker's record). The should-read line also mends finding 3.

### Finding 3, report line 38

- As landed (line 38): "| slot.hud.final Take 2 | by code (pick 399) |"
- Should read: "| slot.hud.final Take 2 | look_developer_a, by code, on order LDA-REDRAW-27 (pick 399) |"
- Evidence (STATED, out/pcd41/LEDGER-PASS16.tsv:434): "LDA-REDRAW-27; KBA-REDRAW-53 Job 1 and KBA-REDRAW-54 Job 1; root picks 399/367"
- painter_ab: A fault on line 38, as he says: the maker's order is not named in section b. Not a fault on line 61: line 61 is root's pick 399 copied whole, equal to line 42 of r6/kit/ROOT-PICKS-376-ON.md (MEASURED by painter_ab); the report copies picks whole and does not add to them, so line 61 is not mended.

### Finding 4, report line 39

- As landed (line 39): "| the Dread floor (bar.boss.dread.floor) | cut from the landed track (pick 398) |"
- Should read: "| the Dread floor (bar.boss.dread.floor) | knight_builder_a, cut from the landed track (pick 398) |"
- Evidence (STATED, out/pcd41/LEDGER-PASS16.tsv:231): "STATED knight_builder_a"
- painter_ab: A fault, as he says: the "made by" cell names a way and not the maker; the ledger names the cutter, knight_builder_a.

### Finding 5a, report line 27

- As landed (line 27): "They are takes on main that Project Planner's composer has not laid, so they move no bin and are not binned here."
- Should read: "They are takes on main that move no bin and are not binned here. Four of them (panel.gold Take C, slot.hud.final Take 2, the Dread floor, the trigger cap Take 1) are among Project Planner's ten release 6 scratch lays (commit 7c40ba5901be3d8dbf9de9e0921a4d1c745c410c), a real record of its own; no owed measure has been read on a lay of any of the eight, so none moves a bin."
- Evidence (STATED, out/pcd41/LEDGER-PASS16.md:16): "Ten release 6 scratch lays"
- painter_ab: A fault, as he says: "has not laid" is wrong for four of the eight. The report itself, line 29, copies the cutter: "Ten of ten release-6 scratch lays bound" (MEASURED by painter_ab), and its rows on lines 36 to 40 quote his KBA-REDRAW-58 reads of those lays. Which four: STATED by painter_cd (PCD42-CHECK.tsv) and by the cutter's KBA-REDRAW-58 mails named in those rows.

### Finding 5b, report line 83

- As landed (line 83): "- The eight pieces of section b move no bin until his composer lays them."
- Should read: "- The eight pieces of section b move no bin until an owed measure is read on his composer's lay of them; the release 6 scratch lays of four of them are not such a read."
- Evidence (MEASURED, out/pab71/FINAL-KIT-REPORT-DRAFT23.md:29): "These are adapter proofs, not C10 grain identities, composed looks, cutter scores or approvals."
- painter_ab: The same fault as 5a, on the line he names as 83 (MEASURED by painter_ab: it is the line in "Still open at landing 19").

No bin, no count and no table row changes: the data table (landed as "Rouge lite Game - Round 7 Kit - Final Report As Of Landing 19 painter_ab - Data.tsv") and the Path To Done stand as landed.

## His ten notes, no change made for them

Word for word from his table (PCD42-CHECK.tsv: point, check, then his detail):

- 2 | 3.7 changed state | Added attribution and no-change annotation only.
- 3 | 3.7 | Literal state-cell difference shown; added suffix is attribution, not a change.
- 2 | 3.18 changed state | Added attribution and no-change annotation only.
- 3 | 3.18 | Literal state-cell difference shown; added suffix is attribution, not a change.
- 2 | 3.25 changed state | Added attribution and no-change annotation only.
- 3 | 3.25 | Literal state-cell difference shown; added suffix is attribution, not a change.
- 2 | O9F changed state | Added attribution and no-change annotation only.
- 3 | O9F | Literal state-cell difference shown; added suffix is attribution, not a change.
- 4 | panel.gold_B2 additional small-view disclosure | Additional supporting file, not a conflicting landing; no picture or landing tree opened.
- 6 | path wording note | No missing entry implied by the verified table; wording only.
