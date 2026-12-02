# PCD-REDRAW-31: second-hand check of final kit report, Part B

2026-12-01, MST (TZ=America/Boise date). MEASURED against root's Landing 13 written records only. All five pinned input sizes and SHA-256 prefixes match the order. The flattened revision 14 parts data, redraw-history TSV, and Landing 13 tree agree on all 170 file names; history and tree also agree on Git blob SHA and byte count for every file. The 170 part statuses are 17 fault and 153 not judged. No line here is an approval.

## Where entries stand

**MEASURED: 135 checked; two omissions, one historical exception.** Joined the landed parts' exact file names to the first/last commit columns of REDRAW-ON-MAIN.tsv. Mapped each file to its redraw order by the landed take, first via the exact ledger take key, then via order-code suffixes or exact file-number aliases when needed. Parsed each leading landing-number/commit clause in Part B, checked the commit as a prefix of the actual full commit, and distinguished a later change at the same path from the first appearance of a file.

| Entry | Report's landing marks | MEASURED from files present at Landing 13 |
|---|---|---|
| 1.10, MD 82 | 3 `27fe086d` only | `pill.dark.pill.png` first at 1 `8ad586299800bf99496d8edf0673af042649d79a`; `pill.dark.riveted.png` first at 3 `27fe086d93deb62cc8708302a405a6ec7233b540`. The entry's own “why” already names `8ad5862`. |
| 1.12, MD 84 | 7 `34871fe` only | `plate.row.row.png` first at 1 `8ad586299800bf99496d8edf0673af042649d79a`; `plate.row.normal_t3.webp` first at 7 `34871fe42d5a683ebc687a7839e853db76d36957`. The entry's own “why” already names `8ad5862`. |
| 3.19, MD 118 | 3 `27fe086d`, 5 `7f90a1e`; prose says the previous field was removed at 10 | Only `field.text.field_c2.png` is on the current tree, first at 5 `7f90a1ebbca3b8192c4fa69bb420be1a8669d60c`. Ledger row 200 records the former `field.text.field.png` at 3 `27fe086d93deb62cc8708302a405a6ec7233b540`; the old path is absent from this tree. This extra mark is historical, not a second current file. The current tree does not independently date its removal. |

All **24** rows that say “not landed” have no file of their own; **111** rows say landed and each has its own file(s). The accompanying line 67 says **110 landed / 25 not landed**, which disagrees with both the actual rows and the file join. A17 is landed in its own right: `button.iconbox.pause.png`, Landing 3, exact ledger take `R3.2h_t2`. Row 3.2 also cites that take's blind reading; this is a reference, not ownership of a second file. The correct historical replacement at the same path is 3.33: Landing 3 first; Landing 13 replacement.

Proof row before the count: by eye, MD 102 lists 3.3 at 5 `7f90a1e` and 6 `c44d981`; history lines 18–19 give Landing 5 for `button.disabled.plate.png` and 6 for `button.disabled.run970_t2.webp`. The script resolves both files and both commit marks to 3.3; it also recovers 1.14 as unlanded with no file of its own.

## Every file has a row

**MEASURED: 170/170 assigned, 0 unowned, 0 with more than one primary Part B owner.** For a literal cross-part count, 127 files have only their Part B owner; the following 43 have one Part B owner and one explicit Part A K-path reference. None has two K references. These overlaps are useful references, not two paint orders. The join is by exact file path in K-PATHS-ON-MAIN.tsv; shared legacy piece names or mentions inside prose do not confer another owner.

| Path below redraw/ | Part B | Part A |
|---|---|---|
| badge.gold.png | 1.9 | K30 |
| badge.iron.png | 1.9 | K30 |
| bar.boss.dread.png | 3.25 | K17 |
| bar.boss.track.track.png | 3.22 | K08 |
| bar.escape.track.track.png | 3.24 | K17 |
| bar.groove.track.track.png | 3.23 | K29 |
| bar.health.track.track.png | T2 | K29 |
| bar.xp.track.track.webp | 3.21 | K08 |
| button.gold.normal.png | 2.1 | K13 |
| button.iron.normal.png | 2.2 | K13 |
| button.small.gold.normal.png | 2.3 | K14 |
| button.small.iron.normal.png | 2.3 | K14 |
| card.frame.cosmetic.frame_1.png | A1.1 | K21 |
| card.frame.cosmetic.frame_2.png | A1.2 | K21 |
| card.frame.cosmetic.frame_3_t2.png | A1.3L | K22 |
| card.frame.cosmetic.frame_4_t2.png | A1.4L | K22 |
| card.frame.cosmetic.frame_5_t2.png | A1.5L | K23 |
| card.frame.cosmetic.frame_6.png | A1.6 | K23 |
| card.frame.dark.frame.png | 1.2 | K07 |
| card.frame.default.frame.png | 1.1 | K06 |
| card.frame.evolved.frame_t5.webp | 1.4 | K20 |
| card.frame.evolved.frame_t6.webp | 1.4 | K20 |
| card.frame.gold.frame.png | 1.3 | K07 |
| chip.selected.png | 1.8 | K09 |
| chip.unselected.png | 1.8 | K09 |
| field.text.field_c2.png | 3.19 | K14 |
| header.bar.bar.png | 2.8 | K31 |
| header.plate.plate.png | 2.10 | K02 |
| knob.round.knob.png | 3.8 | K18 |
| panel.crest.crest.png | 1.5 | K24 |
| path.dash.travelled.png | 3.12 | K18 |
| pill.dark.pill.png | 1.10 | K30 |
| plaque.land.plaque.png | 3.18 | K29 |
| plate.row.row.png | 1.12 | K17 |
| ring.medallion.ring.png | 3.20 | K31 |
| scroll.thumb.png | 3.17 | K08 |
| seal.seal.png | 1.6 | K20 |
| slot.hud.slot.png | O9 | K08 |
| tab.selected.png | 1.7 | K15 |
| tab.unselected.png | 1.7 | K15 |
| timer.flourish.flourish.png | A12 | K03 |
| toggle.track.off.png | O3 | K18 |
| toggle.track.on.png | 3.8 | K18 |

Proof row before the count: the take `RA2i_t1` occurs under 2.3 in the ledger and K path line 43 names `redraw/button.small.iron.normal.png` under K14. MD 103 explicitly refers the piece from 3.4 to 2.3, with no separate paint. The script yields 2.3 + K14, not a third ownership assignment to 3.4.

## Bins

**MEASURED: all 135 agree with the report's rule**, yielding 15 fault, 120 not judged, 0 passed. Grouped the revision 14 status of each exact landed path by its primary Part B owner, joined that entry's exact ledger state, and applied MD line 65: an entry is fault if any of its parts is fault or the ledger explicitly marks an entry fault. The two fault entries with no landed file are 2.11 and 3.11; each ledger state says “tries spent, shown with its fault.” This is an entry-level fault, not a file status. There are **three** mixed-status entries, not just the two flagged in the order:

| Code | Entry bin | File statuses |
|---|---|---|
| 1.12 | fault | `plate.row.row.png` not judged; `plate.row.normal_t3.webp` fault |
| 3.3 | fault | `button.disabled.plate.png` fault; `button.disabled.run970_t2.webp` not judged |
| 3.32 | fault | `plinth.turning_t1.webp` not judged; `plinth.turning_t2.webp` and `plinth.turning_t3.webp` fault |

Proof row before the count: MD 102 calls 3.3 fault; the two parts-data status fields above were read by eye. The script asserts both status values and recovers fault without converting the sibling's not-judged status.

## STAND-IN

**MEASURED: 24/24 unlanded B rows have a populated cell; 0 with neither stand-in nor reason.** The list and the data have the same **25 Part B entries, exact same cell text**, and the same 6 K entries and text. The 25 Part B cells comprise the 24 unlanded rows plus 3.32, the landed plinth with a separate look for Brandon. The unchanged count line at MD 267 says **16 entry rows, 6 K rows**; it should say **25 entry rows, 6 K rows** if it continues to count every non-dash cell. Joined each item by exact entry/K code and removed the bullet prefix only after checking its code, piece label and bin.

Proof row before the count: MD 86 and 269 both name 1.14's revision-2 slot from K08, passed, as stand-in. The script asserts matching text, marks the entry unlanded, and finds no path assigning it a separate paint.

## Markdown and data table

**MEASURED: 135 rows, 11 shared columns, 1,485 cells.** After taking out Markdown cell padding and decoding escaped bars, 1,477 cells match the raw TSV exactly. The remaining eight each have exactly one trailing ASCII space in the TSV value, not in the parsed Markdown value; all 1,485 match after stripping that TSV padding. Joined by exact entry code in the same row order and compared each shared column, not a free-text search.

| Code | MD line | Shared column | End of MD value | End of TSV value |
|---|---:|---|---|---|
| 3.7 | 106 | why, with whose | `Cutter:` | `Cutter:␠` |
| 3.9 | 108 | why, with whose | `right end hidden beneath the knob;` | `right end hidden beneath the knob;␠` |
| 3.17 | 116 | why, with whose | `Q2 does` | `Q2 does␠` |
| RI.8 | 142 | why, with whose | `lands with the` | `lands with the␠` |
| RI.10 | 144 | why, with whose | `icon.reroll.png` | `icon.reroll.png␠` |
| A7a | 176 | why, with whose | `read blind, no` | `read blind, no␠` |
| A17 | 183 | why, with whose | `size basis: STATED` | `size basis: STATED␠` |
| T3 | 187 | why, with whose | `RT3_t1 recut 847 ×` | `RT3_t1 recut 847 ×␠` |

Proof row before the count: the script asserts the first five decoded cells of MD 102 are 3.3, button.disabled, fault, dash, dash, exactly as the TSV gives them.

## Not checked

No image, render, live hosted view, or code-loaded stand-in was opened. Part A and its K map were not re-audited; only their explicit path and stand-in cross-references were used. Commit history before Landing 13 is from the supplied history table or, for the retired field, the ledger's written record; the independent prior-tree/removal-commit check was outside these inputs. No new decision on a look, a fault, or an approval was made.

Reproduce with `python3 r6/kit/out/pcd31/check_part_b.py`. The script reads records only and writes its findings to stdout.
