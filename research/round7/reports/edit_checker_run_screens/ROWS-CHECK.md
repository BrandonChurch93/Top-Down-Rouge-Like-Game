# Rows check, LR334 to LR355 (the run rulings R1 to R22)

By edit_checker_run_screens, for Project Planner. Written 10:17 AM MT, Tue Dec 1, 2026 (clock read).

Rows read: `research/round7/reports/run_rows_writer/rows.md` (in the workspace: `dk_decisions/round7/run_rows_writer/rows.md`), each line whole. Rulings read whole: `research/round7/lead/RULINGS-6.md`, Part 2 (the head with rules PN and DR, lines 23 to 30; R1 to R22, lines 34 to 61; the Owed list, lines 91 to 99). Also read: the draft `research/round7/compose/list/answers_run_draft.md` rows 1 to 22, the practice file `research/round7/reports/run_practice_reader/practice.md`, the writer's `READING.md`, `COMMON.md`, `ROWS-COMMON.md`, the section head `lead/integrate2/assemble/head.md`.

Counts: OK 20, UNCLEAR 2, WRONG 0, MISSED 0, ADDED 0. Both UNCLEAR are light.

Ugly part first, outside the counts: later rulings changed nine of these rows and none carries a "(Changed by …)" note. See "Later rulings" at the foot. By the letter of check 6 (the list in COMMON.md) the rows pass, since none of them is in that list (MEASURED by reading COMMON.md lines 45 to 78).

## One line per row

| Row | Ruling | Verdict | Note |
|---|---|---|---|
| LR334 | R1 | OK | The gloss "LR-U5 stands in this file as LR302" is true (MEASURED, LEAD-RULINGS.md line 389). |
| LR335 | R2 | OK | Changed later by P2C-23 (b); no note. See foot. |
| LR336 | R3 | OK | |
| LR337 | R4 | OK | The practice lean is shortened ("match the controller brand" is in LR341). No cure. |
| LR338 | R5 | OK | The ruling's link (Apple, Game controls) is carried. The lean drops "anywhere on the screen". No cure. |
| LR339 | R6 | OK | Brandon's words letter for letter, with the date and the time; the row adds the year 2026. |
| LR340 | R7 | OK | The key values the row adds are true (MEASURED, RULINGS-3.md line 73; text file lines 107, 108). |
| LR341 | R8 | OK | Touched later by N6 and P2C-3. See foot. |
| LR342 | R9 | OK | |
| LR343 | R10 | OK | |
| LR344 | R11 | OK | |
| LR345 | R12 | OK | The writer's READING (c) 5 says this row says the ruling gives no reason of its own; it does not say it. Cure RC-LR345-1. Changed later by P2-33; no note. See foot. |
| LR346 | R13 | OK | Changed later by P2-5 and P2C-4; no note. See foot. |
| LR347 | R14 | OK | |
| LR348 | R15 | OK | |
| LR349 | R16 | OK | Brotato's link on the ban is dropped here and stands in LR354. No cure. Touched later. See foot. |
| LR350 | R17 | UNCLEAR | "The lean rests on guidance" names no guidance. Cure RC-LR350-1. Changed later by point 22 (a); no note. See foot. |
| LR351 | R18 | OK | Touched later by G2R-10 and N17. See foot. |
| LR352 | R19 | OK | The gloss "by LR234 Skip never pays less than 1" is true (MEASURED, LEAD-RULINGS.md line 321). |
| LR353 | R20 | OK | The gloss "T1 point 3, LR321 (3)" is true (MEASURED, RULINGS-3.md line 56; LEAD-RULINGS.md line 408). Changed later. See foot. |
| LR354 | R21 | OK | The ruling's links (Apple, Alerts; XAG 115) are carried. The label MEASURED before Apple's controller map sentence is dropped; no label is raised. Touched later by N5. See foot. |
| LR355 | R22 | UNCLEAR | "Not owned: not drawn." cannot be placed by a lone reader. Cure RC-LR355-1. |

## What was checked on every row, and how

MEASURED by the checker, by script on the 22 lines:
- Four cells; the Why closes with `PROPOSAL of Project Planner.`; no em dash; none of the banned words.
- Every link address in the row stands letter for letter in the ruling or in the practice file. The ruling's own links (R5; R21, two) are all carried.
- Every string in backticks or quotes stands in the ruling's line, the Part 2 head or Owed list, the draft's row or the practice file.
- Every number in the Ruling cell stands in the ruling or the draft's row (the one number added is the year in LR339).

STATED, by reading each row against its ruling line whole:
- Every sentence of the ruling is carried whole or shortened without loss; reasons are moved to the Why cell. No setting, key, part, file name, condition, exception or order of steps is dropped or changed.
- Nothing is added that the ruling, the draft or the practice file does not hold, apart from the true glosses named in the table.
- The labels in the practice parts are the practice file's; no STATED became MEASURED.
- Check 7: LR346, LR350 and LR355 lean on "quoted at the head of this section". The head (`lead/integrate2/assemble/head.md` lines 24, 25) quotes rule PN and rule DR in full, so the rows can be read alone once the head is in.

## Rows that are not OK

### LR350, UNCLEAR (light)

- The ruling (`RULINGS-6.md` line 53, R17) gives no link and cites no practice. The row says so and carries practice R7 so that the two games are not left blank.
- The row's words: "How sure, by the reader: strong for cards, thin for tools, where the baseline shows no helper line and the lean rests on guidance."
- The practice file's words (`practice.md` line 136, R7): MEASURED, guidance: "Avoid / provide alternatives to requiring buttons to be held down". https://gameaccessibilityguidelines.com/full-list/ . WCAG on extra content: "Persistent: The additional content remains visible until the hover or focus trigger is removed, the user dismisses it, or its information is no longer valid." https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html
- The row drops both, so its last sentence points at nothing. It also drops the picture `Treasure_Chest_with_1_item.jpg` (line 134), which changes nothing.
- The cure (RC-LR350-1): the two sources added after the UNKNOWN sentence, quotes and addresses letter for letter, with the reader's label.

### LR355, UNCLEAR (light)

- The ruling's words (`RULINGS-6.md` line 61, R22): "Not owned: not drawn."
- The row's words: the same four words.
- A reader without the ruling cannot tell what is not owned. Exact rules D6 (`game-plan/GAME-PLAN-exact-rules.md` line 57, MEASURED in `/tmp/plan_stage1/v0`) says: "With Chest redraw owned" and "hide it if not owned".
- The cure (RC-LR355-1): "Where Chest redraw is not owned, Redraw is not drawn (exact rules D6: `hide it if not owned`)."

### LR345, OK, with a cure the lead may take or leave

- The ruling (`RULINGS-6.md` line 45, R12) gives no reason. LR344 says "The ruling gives no reason of its own; it takes the run list builder's proposal." LR345 goes straight to the draft's grounds. The writer's READING (c) 5 says both rows say it.
- The cure (RC-LR345-1): "The ruling gives no reason of its own." set before "The draft's grounds".

## The cures file

`row_cures.json`: three cures (RC-LR355-1, RC-LR350-1, RC-LR345-1). MEASURED: a few lines of Python read `run_rows_writer/rows.md`, took each row's line, and counted each `old` in it; each stands exactly once. The same proof was run on `changed_by_notes.json`.

## Later rulings that changed these rows (for the lead; not counted above)

None of these rows is in COMMON.md's list, and the rows were written before these rulings. A builder who reads the row alone builds what no longer holds. All lines are of `research/round7/lead/g2/RULINGS-G2.md` unless said. Row numbers of the later rulings are by ENDGAME.md's table and `integrate3/P2C-MAP.tsv`.

Changed in so many words (ready notes in `changed_by_notes.json`, four, in the form of ROWS-COMMON.md line 46):
- LR335 (R2, the count after the level word). P2C-23 (b), line 802 (LR492): the count is drawn on the seal's face; "It takes no room in the level plate on any shape". The row's place no longer holds. Heaviest.
- LR345 (R12, the kind word above the name). P2-33, line 553 (Boss, LR496): "The painted order, the name and then the kind"; "R12 is amended in the order only."
- LR346 (R13, in `ribbon.caption`) and rule PN in the section head. P2-5, lines 476 to 479: one notice plate; "Rule PN changes in one word, its piece"; "R13's `{boss} got away.` stands in the notice plate, in the name plate's place above the bar". P2C-4, line 738 (LR489, also LR497): the plate has two skins, and the got-away line takes `plate.notice`. The head's quote of PN still names `ribbon.caption`.
- LR350 (R17, always visible, not hidden). Fourth list, point 22 (a), line 410 (LR487): helper lines only where the shape at that Text size holds every legal hand; "On the two phones they are not drawn at any Text size"; "This amends C6 for the two phones". P2-40 to P2-42, lines 576 to 585 (P2-42: a dead tool's reason shows in the `tooltip` part where helper lines are not drawn).

Touched, where I give no note because the later ruling does not name the run ruling or adds to it without replacing it (the lead says whether a note is owed):
- LR353 (R20, the order of what gives way). Point 14 (h) line 325; point 20 (e), (f) lines 394, 395; point 22 (b) line 411; P2-39 line 574; P2C-6 (the order on the sideways phone). The order in the row is no longer the whole order.
- LR351 (R18). G2R-10, lines 115 to 140 (LR485): one plan for every device, the cap's seat. N17 (`lead/integrate2/NEW-SMALL-RULINGS.md` line 96, LR490) hangs from LR351.
- LR349 (R16). Point 15 item 4, line 326; P2-43, line 587; P2C-104, line 1492 (LR493): the pick step's prompt and caption.
- LR341 (R8). N6 (`NEW-SMALL-RULINGS.md` line 25, LR490): the mouse is the keyboard's device. P2C-3, line 736 (LR497): `Hold to ride` stands on the lesson plate, in `call`, cream.
- LR354 (R21). N5 (`NEW-SMALL-RULINGS.md` line 21, LR490): stacked buttons, confirm above. The capitals of P2C (line 1360).
- Rule DR in the section head: amended for a view with a banner (P2C-111, line 1549) and for REFUND (P2C-121, line 1635). Menus, not these rows.

Not a change: ENDGAME's "By P2C-98: R8" is the Evolve writer's own R8 (line 1444), not the run ruling R8.

UNKNOWN: whether the later rows (LR485 to LR497) say what they changed in these rows. They were not written when I checked (only `board_rows_writer/close/rows.md` stood, with LR488). I check that when the closing rows come. UNKNOWN also: whether a still later ruling changed P2C-23 (b), P2-33 or P2-5 again; I read the lines named and the P2C heads of the map, not every later point.

My recommendation: take the four notes, so no row of this section sends a builder to a place that fell; for the five touched rows, one note each that names the later row, written by whoever writes that later row.
