# save_notices: reference against composed

Layout writer for the save prompts, Mon Nov 30, 2026, written by about 9:37 PM MT, composed numbers checked 9:42 PM MT. Sheets in this folder, eight, all opened.
Labels: MEASURED (read off the sheet by eye, about), STATED (a named file), UNKNOWN, PROPOSAL.
How measured: painted numbers read by eye on the sheets and on two ruler crops (iPad and upright step 2), give or take 4 pt (8 px on the computer). Composed numbers MEASURED from `out/<screen>/<moment>_<shape>_measures.json` (Text size 100%) and the layout built in memory at 100% (no render). Computer numbers are px of 1920.
Letters: R ruling, F floor, C plan corrects the painting, K kit lacks the piece, B to be rebuilt.
The banner is a library part (rule BN; `chrome.banner`); my module gives it words. Every B below is an ask to the library, and I change my calls to match.

References (8 of 24 pictures have one):
- cannot_save_banner: upright R6 UI69-3 m6 take 2; sideways R6 UI69-4 m6 take 2; iPad R6 UI69-2 m6 take 2; computer R5 UI34-1 m6.
- other_tab: upright R6 UI69-3 m7 take 2; sideways R6 UI69-4 m7 take 2; computer R5 UI34-1 m7; iPad R5 UI34-2 m7 (cut from the sheet, low detail).
- No reference: cannot_save_first_launch carries the m6 banner onto the Title (UI67); other_tab_read_only carries the m7 notice onto Main (UI68); incompatible carries the prompt of UI69 m5 (crest, gold title, divider, worded buttons) as a full view; controller_lost_menu draws nothing new and is Settings m1.

## Arrangement

1. MATCH. The banner's place: under the header, over the tabs, across the panel, on all four shapes.
2. B. Banner on the upright phone: painted one plate of two rows, the icon and the words in the first, two equal buttons across the whole width in the second. Composed: the two buttons small, at the right end of the second row.
3. MATCH. Banner on the sideways phone, the iPad and the computer: one row, words at the left, the two buttons at the right end.
4. R. other_tab: painted has no banner. The notice stands in the `Save status` row of the Save group, with `Take over` in that row (upright: a gold button as wide as the card under the line; wide shapes: a gold button at the row's right end). Composed: the banner of rule BN at the top with `Take over`, and the line again in `Save status` with no button (BN; M31, LR408: one banner, the same on every menu).
5. B. `Take over` is the one gold thing in the painted pictures; composed draws it as an iron `button.small` like `Retry save`. PROPOSAL: the banner's first action in the gold kind when it is the only way on.
6. Not mine: the Save group under the notice (disabled buttons two by two on the phone, Credits) and the Settings header are in the Settings writer's DIFF.

## Size and weight

7. B. Banner words. MEASURED width of `Progress cannot be saved`: painted 1.2 times composed on the upright phone, 1.4 sideways, 1.7 iPad, 1.75 computer. Painted serif, bold; composed sans.
8. B. Banner buttons on the upright phone: painted 155 pt wide each; composed 100 and 112 pt. Words about 1.3 times.
9. F, part. Banner button height: painted about 35 pt on both phones; composed plate 40 pt (`rules.json` sizes, `small`) inside a touch rectangle of 48 pt (`touch_min`, MEASURED 100 by 48 and 112 by 48). The 48 pt rectangle stands; the plate may go to the G2R-13 size.
10. F, part. Banner height on the sideways phone: painted 46 pt; composed 61 (the 48 pt touch rectangle and the plate's room each side, `w.row_in`). Upright: painted 101, composed 85: B, taller with item 2.
11. B. Warning icon: painted a filled amber triangle about 30 pt; composed an outline of 14 pt.

## Trim

12. B. A gold line parts the words from the buttons on the iPad; composed none.
13. K. Banner plate: painted a long iron plate with a gold rim and a rivet at each end; `plate.row` has a band and an inner gold line.
14. K. Banner buttons: painted small iron buttons with rivets and a bright rim; `button.small` has no rivets.

## How I would rebuild (each B)

- 2, 8: `chrome.banner` on the upright phone lays its buttons as equal halves of the banner's width under the words.
- 5: `chrome.banner(..., main=True)` or a kind per button, so `Take over` (and `Retry save`) can be gold.
- 7, 11: the sizes of G2R-13 for the role `banner`, the filled `warning` icon at about 30 pt.
- 12: the cell line of the fact row part (import_save item 3).
- incompatible (no reference): the library's prompt head (crest, gold title, divider) over the three stacked buttons, at the G2R-13 sizes.

Counts: B 6, R 1, F 2, K 2, C 0, MATCH 2.

## After G2R-13 Part 1 (10:21 PM MT; nothing built, no render)

STATED: `g2/RULINGS-G2.md`, "G2R-13, Part 1". Sizes are upright phone, sideways phone, iPad (pt), computer (px).

Each B line, the part and the size it is built with:
- 2, 8 (upright banner, equal buttons). `chrome.banner`; equal widths first (point 16); `small` 40 / 18 on the phones (points 13, 19). The arrangement is not in Part 1: OPEN 8.
- 5 (`Take over` gold). Not in Part 1: OPEN 9.
- 7 (banner words). Vollkorn Bold (point 6); the question on sans is struck. Role not named for a banner; nearest the painting is `label` 20, 18, 26, 32: OPEN 8.
- 11 (warning icon). No row: OPEN 6 (the same note part as Import).
- 12 (gold line on the iPad). Goes with the fact row's cell line: OPEN 4.
- 9, 10 (F, part). Point 19 keeps `small` at its drawn 40 pt on the phones (painted row buttons 39.2 to 40.8); the iPad's is 56 / 26 w and the computer's 80 / 36 w (point 13). So line 9 is now R, point 19, with the 48 pt touch rectangle as before.
- incompatible (no reference; point 5). The prompt head of point 20 and the buttons of point 13: `Export code` main 56 / 32, 52 / 28, 80 / 38, 102 / 56; `Play without saving` second and `DELETE SAVE` warn 52 / 28, 48 / 24, 68 / 30, 96 / 45; stacked at one width, one step for all (point 16). The sentence in `label`. The head without a word: OPEN 10.
- controller_lost_menu, cannot_save_first_launch, other_tab_read_only (no reference): the parents' own rebuilds (Settings, Title, Main) with the banner as above; the sheet says `no reference`.

My PROPOSALS:
- Falls into OPEN 10: "the panel has no title" (point 20 gives every panel a head).
- Stand, no painting departs: the recovery view as one panel with no header and no Back; three stacked buttons in M32's order; the second sentence owed for a broken save (the text file's); the ring stays after a controller is unplugged; the moment is the parent built whole with the banner on it.
- New, follows the painting: `Take over` gold (OPEN 9).

Letters that move: 9 from F to R (point 19). Counts now: B 6, R 2, F 1, K 2, MATCH 2. Open questions: `out/remap_keys/look/OPEN.md`, lines 6, 8, 9, 10.
