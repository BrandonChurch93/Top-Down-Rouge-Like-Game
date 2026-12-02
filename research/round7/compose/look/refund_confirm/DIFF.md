# Refund confirm: the composed prompt against its painted references

Layout writer for Upgrades. Written again Tue Dec 1, 2026, in pass 2 of the second half of Part B (7:44 PM MT, clock read), after the kit switch, on kit load 3, the library's twenty-second stamp and the compose tool's release 4, with the pictures of pass 2 opened (drawn on load 2, the twenty-first stamp and release 3; the layouts have the same elements on both, MEASURED by me). The module is unchanged since Part A; the prompt wears the kit's loaded pieces, and the parent under the dim is the Upgrades screen as it is built now. The prompt is accepted as built (P2C-126 (a)); nothing is open. What holds, in words, is in `RULES.md` beside this file.
Brought up to round 4's snapshot on Wed Dec 2, 2026, 5:57 AM MT (clock read): the prompt's heights below are those of the layouts counted with no render on stamp 24, release 6 and the round 4 text tools, 5:19 to 5:21 AM MT (MEASURED by me; each is 4 to 10 higher than on the twenty-second stamp, the buttons, their words and the title as they were). The module is unchanged (md5 416da79c33aea244b0d244675f8459bf). The pictures of rounds 3 and 4 and what was read on them are in `RULES.md`, Moments and counts.
Round 4 read on Wed Dec 2, 2026, 6:27 to 6:44 AM MT (clock read): the farm drew the snapshot, 8 pictures at each of 100%, 125% and 150%, from layouts byte-equal to the count this file's heights come from (MEASURED by me); all 24 opened. No figure below moved. One fault the pictures show is no difference against a painting and is not counted below: the prompt cuts the REFUND button that opened it on 3 pictures (the sideways phone's `refund` at 100% and 125%, the iPad's `refund_with_saved_run` at 150%), against P2C-193 (ah) (2); it is the line under `## Known items` in `RULES.md`.
Labels: MEASURED (seen by me on a sheet I opened, or read from a layout or measures file I name), STATED (written in a named file), UNKNOWN, PROPOSAL (mine).
Letters: R a ruling says so; F a floor; C the plan corrects the painting's content; K the kit lacks the piece; B to be rebuilt to the reference.

## The build and its count

- Module `screens/refund_confirm.py`: one call of `chrome.prompt(..., kind='main', focus='cancel', width='refund', note=, note_icon=False, coins=)` over the Upgrades screen. No STAND-IN is in the module: the saved-run note stands on the kit's `plate.note`, loaded.
- 2 moments, 4 shapes, 8 layouts. Count without render, MEASURED by me, 7:31 to 7:44 PM MT on Dec 1: lint PASS and `--longest` with 0 files with a miss at 100%, 125% and 150%; 0 pieces outside the design box.
- Pictures: what was drawn, when and from which tree is in `RULES.md`, section Moments and counts. Since round 2 of the farm (in `out/refund_confirm/` from 8:24 PM MT, Dec 1) the 8 pictures at 100% are of after the kit switch, and all 24 at the three sizes were opened by me (8:39 to 8:50 PM MT). What this file says of the composed prompt was written on the eight pictures at 150%, the two of the sideways phone at 100% and the layouts; on round 2's pictures I saw nothing that differs from it but the lit wallet over the panel's corner on the sideways phone at 150% with the note (`RULES.md`, Open).

## The references, and where they are

| Shape | Picture | Where |
| --- | --- | --- |
| Upright phone | `Round 6 UI72-3_m3 - Clean - 852x1846` | git tree of `/home/user/workspace/tdr_r6`, `references/drafts/round-6/clean/` (not in `r6_drafts`) |
| Upright phone, the prompt's own tile | `Round 6 UI80-3_m3 take 2 - Clean - 794x1981` | `/home/user/workspace/r6_drafts/references/drafts/round-6/clean/` |
| Sideways phone | `Round 6 UI72-4_m3 take 2 - Clean - 1846x852` | `tdr_r6` git tree |
| iPad | `Round 6 UI72-2_m3 - Clean - 1448x1086` | `tdr_r6` git tree |
| Computer | Round 6 has none. Latest: `Round 5 UI37-1_m3 - Clean - 1672x941` | `tdr_r6` git tree, `references/drafts/round-5/clean/` |

- MEASURED: neither UI80-3 m3 file is at the true upright shape. Take 1 is 934 by 1684 (ratio 0.555), take 2 is 794 by 1981 (0.401); the shape is 0.461. I took the highest take. On its sheet the scale is by height, so its sizes below are rough.
- UNKNOWN, not opened by me: the earlier prompt tiles the list names (Round 5 UI45-1 m3, UI45-2 m3, UI45-4 m3).
- MEASURED: every painting shows Save A: 2,260 back, with the saved-run paragraph. That is my moment `refund_with_saved_run`. My moment `refund` (Save B, 9,060 back, one paragraph, by M59) has no painting of its own.

## The two upright references disagree (MEASURED on the paintings at Part A)

`UI72-3_m3`: a plain panel with no crest, a cream title on one line, the two paragraphs with only a space between, CANCEL and REFUND side by side, set over the list with the card clear under it, the parent neither dimmed nor blurred.
`UI80-3_m3 take 2`: the iron frame with the seal and leaves on its top edge, a gold title on two lines, a diamond rule, bold lines, the saved-run paragraph in a bronze plate of its own, CANCEL over a red REFUND at the panel's full width, centred on a dark forge with only the wallet sharp.
The computer's `UI37-1_m3` sides with UI80-3 in design (seal, gold title, rule, centred, parent darkened) and with UI72 in the buttons (side by side, REFUND gold).
Built: the design of UI80-3 and UI37-1 (crest, gold title, rule, note plate, centred over a dimmed parent, wallet sharp), with the buttons of UI72 and UI37-1 (side by side, REFUND gold).

## What matches the painting (MEASURED on the paintings at Part A, and on today's pictures)

- The words, on every shape; the 2,260 of Save A.
- The crest (seal and leaves) astride the panel's top edge, the gold title, the diamond rule under it (against UI80-3 and UI37-1).
- The saved-run lines in a plate of their own under the first lines (against UI80-3).
- CANCEL at the left, REFUND at the right, two equal plates (against UI72-3, UI72-4, UI72-2, UI37-1).
- The wallet bright above the dim; Back and the rest under it (against UI80-3; RQ2).
- The prompt's width: iPad 467 pt, computer 1,000 px (RQ4).
- The focus ring on CANCEL on the computer (as painted on UI37-1).

## Differences

- R1 [R] REFUND's colour on the upright phone. Painted (UI80-3): red. Composed: gold `main`. Ruling: `button.danger` is for Delete save's second step only (RQ1; S8).
- R2 [R] The pair on the upright phone. Painted (UI80-3): stacked, each at the panel's full width, capitals about 30 pt. Composed: side by side, 157.5 by 56 pt each, words 25.5 pt (CANCEL) and 27 pt (REFUND) on the kit's buttons. The library keeps a pair side by side while a step of the ladder holds it (G2R-5). Stacked, the words would stand at the first step (32 and 28 pt) and the panel would be about 64 pt higher (my sum: one more plate of 56 and a gap of 8). PROPOSAL: none; the rule is the family's.
- R3 [R] The title. Painted (UI80-3): two lines, capitals about 30 pt. Composed: one line at 28 pt on the upright phone (32 sideways, 38.5 iPad, 56 px computer): the library's head, fitted to the panel's width.
- R4 [R] The dim. Painted: UI80-3 and UI37-1 darken and blur the parent; UI72 does neither. Composed: black at 60%, no blur (Part 1 point 34).
- R5 [R] The note's plate. Painted (UI80-3): a warm bronze fill with a bright rim. Composed: the kit's `plate.note`, a dark plate (`w.note`). Ruling: the note's face is dark, as on Import, in both prompts (P2C-41 (f)); the brown note is not painted (the lead's additions to the kit order, point 15). The plate drawn by code is ended: the painted piece is loaded.
- R6 [R] The note on the computer. Painted (UI37-1): a hairline between the two paragraphs, no plate. Composed: the plate, as on the other shapes (one design per role, point 3).
- R7 [R] The prompt's place. Painted (UI72-3, UI72-4, UI72-2): over the list, with the card clear beside or under it. Composed: centred on the screen (the prompt family's rule).
- R8 [R] The computer's height. Painted: about 620 px for 1,000 wide, with wide air round the lines. Composed: 480.5 px with the note (375.5 without): type at the table's sizes (`body` 30 px), 31 px between the lines and the pair. The air is the library's to give. Closed: accepted as built (P2C-126 (a)).
- R9 [R] Type. Painted body on the phones about 15 pt regular (UI72) or about 17 pt bold (UI80-3). Composed: `body` 16, 16, 20 pt and 30 px, Bold (G2R-13a).
- R10 [C] Under the prompt. Painted: MIGHT selected, short of gold. Composed: the list's Save A state (Pickup range selected, BUY live) for `refund_with_saved_run`; Save B (MIGHT at rank 2, 4,825 gold) for `refund`.

## Sizes (MEASURED in the layouts, pt; computer px)

| Shape | Prompt, no note | Prompt, with the note | Each button | Words |
| --- | --- | --- | --- | --- |
| Upright phone | 361 by 226.5 | 361 by 308.5 | 157.5 by 56 | 25.5, 27 |
| Sideways phone | 420 by 214.5 | 420 by 277 | 187 by 52 | 28, 30 |
| iPad | 467 by 291 | 467 by 387 | 209.5 by 80 | 30, 32 |
| Computer | 1,000 by 369.5 | 1,000 by 474.5 | 466.5 by 102 | 51, 56 |

## Text sizes 125% and 150% (MEASURED by the count; the eight pictures at 150% opened by me)

- The pair stays side by side on every shape at every Text size, and its words do not change size (a prompt's pair is capped at its 100% size: P2C-168 (c)). The panel grows with its lines.
- With the note, the panel's height at 100%, 125%, 150%: upright 312.5, 366, 459 pt; sideways 281, 330, 332 pt; iPad 391.5, 459, 538.5 pt; computer 480.5, 563.5, 664.5 px. With no note: upright 230.5, 270, 319.5; sideways 218.5, 234, 279; iPad 295.5, 345, 370.5; computer 375.5, 440.5, 469.5.
- Sideways phone at 150% with the note: the panel widens from 420 to 560 pt (the note takes fewer lines), each button is 257 by 52, and the panel stands 332 pt high in a screen of 393.
- The first paragraph breaks at a sentence's end before it breaks inside one (P2C-167 (c), the text tools' doing): one sentence to a line on the sideways phone at 100% in both moments and at 150% with the note (seen by me). No box moved with it.
- No word is made smaller at any Text size.

## What stands in

- Nothing of the prompt's own. Under the dim, the Upgrades screen's stand-ins (`out/upgrades/look/RULES.md`, Stand-ins).

## Counts

10 differences: R 9, F 0, C 1, K 0, B 0.
