# Rows check: LR356 to LR377 (the run screens' rows, R23 to R44)

Checker: edit_checker_record_text. Written 10:19 AM MT, Tue Dec 1, 2026 (clock read). I changed nothing outside this folder.

Rows read: `research/round7/run_rows_writer/rows.md`, lines 24 to 45, and the writer's `READING.md`.
Read whole against them: `research/round7/lead/RULINGS-6.md` Part 2 head (lines 23 to 30), R23 to R44 (lines 62 to 67, 71 to 79, 83 to 89), Owed (91 to 99), rules BN and FX (105 to 110); the draft `research/round7/compose/list/answers_run_draft.md`, rows 23 to 44 and its list of plan lines that disagree; the practice file's R1, R3, R8, R12, R13, R14, R15; `RULINGS-3.md` line 56; the section head `research/round7/lead/integrate2/assemble/head.md`; `LEAD-ANSWERS.md` A8 and A17.
Not read whole: `research/round7/lead/g2/RULINGS-G2.md` (1,681 lines). I searched it for R23 to R44, LR356 to LR377 and the rows' key names, and read the hits. A change to one of these rows that names none of those would not have been found.

Counts: 16 OK, 3 MISSED, 1 ADDED, 2 UNCLEAR, 0 WRONG. Six cures in `row_cures.json`.

## One line per row

| Row | Ruling | Verdict |
|---|---|---|
| LR356 | R23 | MISSED: no note that the war chest line and the overflow were moved by later rulings |
| LR357 | R24 | OK |
| LR358 | R25 | OK |
| LR359 | R26 | OK |
| LR360 | R27 | MISSED: no note that its "two cards whole" half was amended |
| LR361 | R28 | MISSED (light): gives the key's word as `Continue`; a later ruling makes it `CONTINUE` |
| LR362 | R29 | ADDED (light): a doubt about the trace that no file holds |
| LR363 | R30 | OK |
| LR364 | R31 | OK |
| LR365 | R32 | UNCLEAR (light): sends the reader to a ruling file for rule BN |
| LR366 | R33 | OK |
| LR367 | R34 | OK |
| LR368 | R35 | OK |
| LR369 | R36 | OK |
| LR370 | R37 | OK |
| LR371 | R38 | UNCLEAR: never says the strip stands on Defeat too |
| LR372 | R39 | OK |
| LR373 | R40 | OK |
| LR374 | R41 | OK |
| LR375 | R42 | OK |
| LR376 | R43 | OK |
| LR377 | R44 | OK |

Against its own R ruling every one of the 22 Ruling cells carries each number with its unit, each key, part, file name, condition and exception. The five rows below fail on what came after R23 to R44, or on one sentence.

## MEASURED by script, all 22 rows

- Four cells each; each ends `PROPOSAL of Project Planner.`; no long dash and no banned word.
- 40 links. Every address stands letter for letter in the practice file; no bare address; no link of practice R1, R3, R8, R12, R13, R14 or R15 is dropped from a row that cites it.
- Every quote in backticks of 12 letters or more (103 of them, file names aside) stands in the sixth or third file of rulings, the draft, the practice file or the section head. One does not, `The four buttons of LR26`, and the row gives it as the file's first wording, corrected at 6:14 PM MT.
- Every number in the Ruling cells stands in its own ruling or the draft's row, but four: `21` and `23` (the screens' numbers, from the Owed list, line 95), `48` (`RULINGS-3.md` line 56) and the row number LR371 in LR372, where the ruling writes R38.
- No words of Brandon's are quoted in these rows.
- Labels match. A few of the draft's quotes headed "Plan:" or left without a label are written STATED; the draft's legend allows it. Not counted.

## The rows that are not OK

### LR356 (R23): MISSED

The ruling's words, `research/round7/lead/g2/RULINGS-G2.md`:
- line 667 (G2R-13 Part 2, P2-55): "the war chest line under it in `small` Bold (`chest 9`; R23's `fine` is amended)."
- line 754 (P2C-10): "`War chest: +{amount}` stands on a dark pill centred just over the block, in `small` Bold."
- line 786 (P2C-21 (a)): "a position with no legal target pays `chest_overflow_gold` and draws no card".
- line 1135 (P2C-60 (e)): "The overflow (amends R23 in where it is told; P2C-21 (a) stands: no card). `run.chest.overflow` stands once on a note plate, in `small`, centred under the last row of cards and over the chest: one line for every position that had no rank to give, the amount their sum. ... Where no position gives a rank it stands alone in the cards' place. On the sideways phone it stands under the cards, not in the rail."

The row's words: "an overflow by its item, in the place of that item's rank line (`run.chest.overflow`); a war chest by one line under the number, `War chest: +{amount}` (new key `run.chest.war_gold`, 300 pt, `fine`, 1 line".

Cure RC-LR356-1: the note "(Changed by LR489 (P2C-10 ...) and LR494 (P2C-21 (a) and P2C-60 (e) ...): ...)" at the end of the Ruling cell. The row numbers are from `integrate3/P2C-MAP.tsv`; the lead confirms them. The note says nothing of the 300 pt room, which no later ruling I found speaks of.

### LR360 (R27): MISSED

The ruling's words, `research/round7/lead/g2/RULINGS-G2.md` lines 794 to 797 (P2C-22): "The Evolve or Fuse choice takes the Level up's forms where its two cards do not hold whole (amends R27 in its "two cards whole" half; still nothing scrolls). MEASURED by the writer: two cards whole hold on the computer at every Text size, on the iPad at 100% and 125%, on the upright phone at 100%. Upright phone at 125% and 150%, iPad at 150%: one open, as the Level up has it on that shape ... Sideways phone, every Text size: the sideways Level up's form". Lines 952 and 953 (P2C-40): "The head stands under the HUD's level row", at every Text size.

The row's words: "One or two ready changes are shown whole without scrolling at every text size on every shape; a miss there is a layout fault."

Cure RC-LR360-1: the note "(Changed by LR495 (P2C-22 and P2C-40 ...): ...)" at the end of the Ruling cell.

For the lead: "still nothing scrolls" may also end R27's scroll for three or more ready changes, or may speak of two cards only. P2C-22 does not say. The note repeats "Nothing scrolls" and does not choose. My recommendation: the lead says in LR495 which it is, and this note follows.

### LR361 (R28): MISSED (light)

The ruling's words, `research/round7/lead/g2/RULINGS-G2.md` line 1360 (P2C-88 (c)): "Keys whose words change to capitals, 21: ... `run.evolve.continue` `CONTINUE`".

The row's words: "the one key is kept, with the word `Continue`".

Cure RC-LR361-1: the note "(Changed by LR512 (P2C-88 (c) ...): the key's word is `CONTINUE`, in capitals.)" at the end of the Ruling cell.

### LR362 (R29): ADDED (light)

The ruling's words, `research/round7/lead/RULINGS-6.md` line 71: "Hits taken shows a dash with the LR102 label until the hits of seed 20015 at 07:42 are read from its trace. As drafted." The draft, `research/round7/compose/list/answers_run_draft.md` line 39: "Smallest new fixture: the hits count of seed 20015 at 07:42, read from its trace (UNKNOWN)."

The row's words: "Whether that trace holds the count is UNKNOWN."

Neither file doubts that the trace holds the count; the draft labels the count UNKNOWN. Cure RC-LR362-1: "The count is UNKNOWN until the trace is read."

### LR365 (R32): UNCLEAR (light)

The row's words: "(Part 3 of the sixth file of rulings, rule BN, a standing banner)". A reader with none of the ruling files cannot follow it. Rule BN is quoted whole in the head of the section (`research/round7/lead/integrate2/assemble/head.md` line 27), and a menus' row names it "rule BN, in the head of this section".

Cure RC-LR365-1: "(rule BN, a standing banner, in the head of this section)".

### LR371 (R38): UNCLEAR

The ruling's words: `research/round7/lead/RULINGS-6.md` line 81, the heading "### Victory and Defeat", over R38 on line 83. `research/round7/lead/integrate2/LEAD-ANSWERS.md` line 235 (A17 point 7, 6:40 PM MT, Nov 30): "LR371's strip stands on Defeat too (R38 is under the heading Victory and Defeat, and the composed Defeat already lays it ...)".

The row's words: the Point cell says "on a lord's level"; the Ruling cell never names Defeat.

Cure RC-LR371-1: one sentence after "No cap on their number." that the strip stands on Defeat too.

## The proof for `row_cures.json`

MEASURED by me with a few lines of Python, 10:17 AM MT, and the script checks above run again at 10:18 AM MT: for each of the six cures, `old` stands exactly once in its row's line of `run_rows_writer/rows.md`, and inside the Ruling cell; `new` holds no `|`, no long dash and no line break. 6 cures, 0 bad.

## For the lead, seen in passing (not verdicts)

1. Two rulings pull apart on LR371. P2C-80 (d) (`RULINGS-G2.md` line 1305, 5:32 AM Dec 1), iPad and computer: "the gold block and its note stand at the foot of the gold box, under the rule, and the gold lines stand from its top (things won go between them)". R38 puts things won "at the head of the left column on the two-column shapes", over the gold lines. P2C-80 names no amendment of R38. I did not choose and wrote no cure. My recommendation: the later ruling governs, LR499 says so in words, and LR371 takes a "(Changed by LR499 ...)" note for the two-column shapes.
2. `COMMON.md`'s list of changed rulings (lines 72 to 78) names none of my rows. ENDGAME's list names R23 but not R27 or R28.
3. P2C-88 also puts in capitals the words that LR360, LR365 and LR366 quote in passing (`Not now`, `Save and leave`, `Cancel`). Those rows do not rule the word, so I gave no verdict; LR512 should carry the list.
4. Rule PN, used by LR367, was amended by P2-5 and P2C-4 (the notice plate with two skins, LR489 by the map). The section head still gives PN with `ribbon.caption`. The head needs the note.
5. Additions, not changes, as far as my search shows: P2-35 and P2C-9 (FALLEN's ring) and P2-16 (panel widths) on LR369; N2 on rule BN; R29 is confirmed at `RULINGS-G2.md` line 1219.
6. The later rows LR489, LR494, LR495 and LR512 must each say what they changed in LR356, LR360 and LR361. Not checked: those rows had not come to me.
