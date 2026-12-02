# Refund confirm: the composed prompt against its painted references

Layout writer for Upgrades, Mon Nov 30, 2026, written 9:30 to 9:33 PM MT. Asked by the Project Planner's mail of 9:13 PM MT (`g2/LOOK.md`).
Labels: MEASURED (seen by me on a sheet I opened), STATED (written in a named file), UNKNOWN, PROPOSAL (mine).
Letters: R a ruling says so; F a floor; C the plan corrects the painting's content; K the kit lacks the piece; B to be rebuilt to the reference.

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

## The two upright references disagree (MEASURED)

`UI72-3_m3`: a plain panel with no crest, cream title on one line with capitals about 13 pt, body about 15 pt, CANCEL and REFUND side by side, each about 154 by 51 pt, set over the list with the card left clear under it, the parent neither dimmed nor blurred.
`UI80-3_m3 take 2`: the kit's iron frame with the crimson seal and leaves on its top edge, a gold title on two lines with capitals about 30 pt, a diamond rule, bold body, the saved-run paragraph in its own bronze-rimmed plate, CANCEL over a red REFUND at the panel's full width, each about 70 pt high with capitals about 30 pt, centred on a dark forge with only the wallet sharp.
The computer's `UI37-1_m3` sides with UI80-3 in design (seal and leaves, gold title, diamond rule, centred, parent blurred) and with UI72 in the buttons (side by side, REFUND gold).
PROPOSAL: the prompt family's design is UI80-3 and UI37-1 m3: crest, gold title, rule, centred over a dimmed parent. I letter against that. Which stands is the lead's to say.

## Sheets (all opened by me, 9:22 to 9:30 PM MT)

In `out/refund_confirm/look/`: `refund_<shape>.jpg` (my Save B moment against the painting) and `refund_with_saved_run_<shape>.jpg` (the same state as the painting) for four shapes; `refund_with_saved_run_upright_phone_UI80-3.jpg`. Nine sheets.
Sizes are read by eye on the sheets, good to about 2 px on the sheet, and checked once with `look/ruler.py` on the computer's painting (9:31 PM MT): panel 1,000 by 620 px of 1920, title capitals 50 px, body lines 50 px apart, CANCEL 350 by 90 px, REFUND 400 by 90 px, button capitals 37 px. The composed type sizes are STATED in my `*_measures.json` files (prompt title 22 pt, 31 px on the computer; body 16 and 22; CANCEL 17 and 24); a capital is 0.675 of the type size.

## What already matches (MEASURED)

- Upright against `UI72-3_m3`: panel width (357 and 358 pt), title size (capitals 13 and 15 pt), body size, CANCEL at the left and REFUND at the right, button size (154 by 51 pt painted; composed about 154 by 50).
- Sideways against `UI72-4_m3 take 2`: title and body sizes; buttons side by side.
- Every shape: the words; the frame and riveted plates of the kit, as UI80-3 and UI37-1 m3 paint them; REFUND in gold as on the computer.

## Differences: arrangement

- R-A1 [R] Place over the parent. Painted in UI72 (phones, iPad): the prompt lies over the list, and the card with its REFUND and BUY stays clear and sharp beside or under it. Composed: centred over the whole screen, the parent dimmed. Ruling: LIBRARY-2 Group 1 item 4 (the parent under the dim layer); UI80-3 and UI37-1 m3 paint it so.
- R-A2 [R] Buttons stacked. Painted in UI80-3: CANCEL over REFUND, each the panel's width. Composed: side by side, CANCEL left. Ruling: N5 of `integrate2/NEW-SMALL-RULINGS.md` (stacked only where the words do not stand side by side, and then the confirm on top); UI72 and UI37-1 paint them side by side.
- R-A3 [B] Wallet over the dim. Painted in UI80-3 and UI37-1 m3: the wallet stays sharp and bright (on the computer BACK too). Composed: the header is dimmed and blurred with the rest.
- R-A4 [B] Saved-run paragraph. Painted: parted from the first paragraph by a hairline (computer) or set in its own rimmed plate (UI80-3). Composed: a second paragraph with a small gap.
- R-A5 [B] Dim strength. Painted on the computer: the parent is blurred and a little darker; the forge at the sides stays bright. Composed: the parent is close to black.

## Differences: size and weight

- R-S1 [B] Panel, iPad and computer. Painted: iPad about 467 by 335 pt; computer 1,000 by 620 px. Composed: 359 by 275 pt; about 500 by 380 px.
- R-S2 [B] Title. Painted capitals: iPad about 20 pt; computer 50 px; UI80-3 about 30 pt on two lines. Composed: 15 pt; 21 px; 15 pt on one line.
- R-S3 [B] Body. Painted: iPad lines about 26 pt apart; computer 50 px. Composed: about 18.5 pt; about 25 px (type 16 pt and 22 px).
- R-S4 [B] Buttons. Painted height and capitals: sideways 62 pt and 14.5; iPad 54 pt and 16; computer 90 px and 37. Composed: about 50 pt and 11.5; 50 pt and 11.5; 74 px and 16.

## Differences: trim

- R-T1 [B] Crest. Painted in UI80-3 and UI37-1 m3: the crimson seal with gold leaves on the panel's top edge. Composed: none.
- R-T2 [B] Title colour and rule. Painted in UI80-3 and UI37-1 m3: a gold title with a diamond rule under it. Composed: a cream title, no rule.
- R-T3 [R] REFUND in red. Painted in UI80-3 only. Composed: gold. STATED `KIT-PARTS.md` (`button.danger`: Delete save, step two only).
- R-T4 [K] The UI72 look. Painted in UI72: a thin gold rim with corner flourishes, flat plates without rivets. Composed: the kit's iron frame and riveted plates (G2R-5), which UI80-3 and UI37-1 m3 paint. No rebuild proposed.
- R-T5 [K] The seal's star and the crest's sprigs (LOOK.md, kit gaps KG7): the kit's crest is fatter and paler than the painted one.

## How I would rebuild each B, and what I need

The prompt is the library's `chrome.prompt`; my module passes it the words, the button kind and the focus. So every B here is a change to that part, asked of the library, and the same for Buy, Abandon and the other prompts.

- R-A3: the dim layer leaves the wallet (and on the computer BACK) clear. Needs: an option of `chrome.prompt`'s parent call.
- R-A4: a rule or a rimmed note plate between a prompt's body paragraphs. Needs: the library's body lines to take a `note` paragraph.
- R-A5: the dim layer's strength set against UI37-1 m3. Needs: the library.
- R-S1 to R-S4: the prompt's sizes per shape from G2R-13.
- R-T1, R-T2: the title banner with the crest, a gold title and the diamond rule on a prompt. Needs: G2R-13's banner in `chrome.prompt`.

## Moments and shapes with no reference

- `refund` (Save B, one paragraph): carries the same design without the second paragraph.
- Computer: Round 5 `UI37-1_m3` is the latest.

## Counts

B 9, R 3, K 2, C 0, F 0. Fourteen differences.

## After G2R-13 Part 1 (added 10:25 PM MT, Mon Nov 30, 2026; asked by the lead's mail of 10:19 PM MT)

STATED throughout: the parts and sizes are Part 1's (`g2/RULINGS-G2.md`, from "## G2R-13, Part 1"), read by its point number; sizes are for the upright phone, sideways phone, iPad (pt) and computer (px). I build with the library's named values and type no size into my module. Nothing below is rendered yet.

### Which reference stands

Part 1 settles my PROPOSAL of 9:33 PM MT in its favour: every prompt takes the head on the panel (point 20), which is the design of `UI80-3_m3 take 2` and `UI37-1_m3`, not the plain panel of `UI72-3_m3`. Point 8 names `REFUND UPGRADES?` on two lines as painted.

### Letters that change

- R-A1 stays R, now by point 34 (the view behind a prompt is darkened: black 60%). The blur I cited under the library's item goes: point 34, "no blur anywhere".
- R-A2 stays R (N5; point 40 accepts Cancel at the left, the action at the right). MEASURED with `dk.measure.width`: `REFUND` is 134 pt wide at 32 pt and `CANCEL` 114 pt at 28 pt, so on the upright phone's half plates (about 154 pt) the pair holds side by side one step down (point 16: equal widths come first where that costs one step or less).
- R-T3 stays R (`KIT-PARTS.md`, `button.danger`), asked as RQ1.

### Each B line: the part and the size it will be built with

| Line | Part | Size and point |
| --- | --- | --- |
| R-T1, R-T2 | the library's head on the panel, in `chrome.prompt`: the seal with its sprigs on the panel's top edge, lapping it by 0.35 of its height; the title under it in gold capitals; a diamond rule under the title | seal 57, 43, 80, 97; on the sideways prompt the small head, 36 (points 20, 21) |
| R-S2 | the title | `display2` 32, 26, 44, 56; steps 1.0, 0.87, 0.75, then two lines (points 7, 8). MEASURED: the words are 331 pt wide at 32 pt, 269 at 26, 455 at 44 and 579 px at 56 |
| R-S3 | the two paragraphs | `label` 20, 18, 26, 32, Vollkorn Bold ("a prompt's lines", points 6, 7); no last word alone on the last line (point 41) |
| R-S4 | the pair | REFUND `main` 56 / 32, 52 / 28, 80 / 38, 102 / 56; CANCEL `second` 52 / 28, 48 / 24, 68 / 30, 96 / 45; both plates at `main`'s height, one step for the pair (points 13, 14, 16); the word's room from rivet to rivet (point 15) |
| R-S1 | the panel's size on the iPad and the computer | Part 1 names no width for a prompt: RQ4 |
| R-A5 | the dim layer | black 60%, no blur (point 34) |
| R-A3 | the wallet above the dim layer | not in Part 1 (point 35 is for the run's readouts): RQ2 |
| R-A4 | the saved-run paragraph parted from the first | not in Part 1: RQ3 |

### My own PROPOSALS

- None of mine departs from the painting here: the prompt is the library's part. `focus='cancel'` (the ring starts on CANCEL) is not a matter of look and stays.
- Not done, from my report of 8:43 PM MT, and still so: the moment `refund` uses Save B (9,060 back) by M59; every painting shows Save A. The sheet for the painted state is `refund_with_saved_run`.

### Questions struck, because Part 1 answers them

- Which upright reference stands (point 20). The title's colour, size and two lines (points 7, 8, 20). The body's size and weight (points 6, 7). The pair's sizes and order (points 13, 16, 40). The blur and the dim's strength (point 34).
- What remains is in `out/upgrades/look/OPEN.md`: RQ1 to RQ4.

Counts after Part 1: B 9, R 3, K 2, C 0, F 0. Fourteen differences.
