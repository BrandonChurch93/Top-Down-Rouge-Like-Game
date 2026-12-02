# Credits: reference against composed

Ending layout writer, 9:25 PM MT, Mon Nov 30, 2026. Not rebuilt yet: sizes come with G2R-13.
Labels: MEASURED (seen by me on the sheets below, all four opened), STATED (written in a named file), PROPOSAL (mine).
Letters: R ruling, F floor, C plan corrects the painting's content, K kit lacks the piece, B to be rebuilt to the reference.

## Sheets (reference left or top, composed right or bottom, one scale)

| Moment | Shape | Reference | Sheet |
| --- | --- | --- | --- |
| first_viewing | upright phone | Round 5 UI46-3, picture m5 | `look/first_viewing_upright_phone.jpg` |
| first_viewing | sideways phone | Round 5 UI46-4, picture m5 | `look/first_viewing_sideways_phone.jpg` |
| first_viewing | iPad | Round 5 UI46-2, picture m5 | `look/first_viewing_ipad.jpg` |
| first_viewing | computer | Round 5 UI46-1, picture m5 | `look/first_viewing_computer.jpg` |
| from_settings | all four | none painted | none |

The references are tiles cut from the Round 5 contact sheets (no Round 6 clean picture of the Credits is on this machine). Painted sizes are STATED from `tdr_r6/research/round6/run-tools/sweep/boxes/UI46-<n>_m5.json`; mine from `out/credits/first_viewing_<shape>_measures.json`. Phones and iPad in pt, computer in px of 1920 by 1080.

## Arrangement

- C1 [B] The whole design. Painted: one framed panel holds everything: a header plate at its top with the crest on the top edge and CREDITS centred, the well for the names, a foot plate with the buttons. Composed: a full-width header bar across the top of the screen, a separate bare panel under it, a button outside the panel.
- C2 [B] Title place. Painted: centred in the header plate, under the crest. Composed: at the left of a bar, beside the Back box (RULINGS-5 L4, LR332 (6); the lead's LOOK.md names this ruling as the cause and G2R-13 replaces it).
- C3 [B] Crest place. Painted: on the header plate's top edge, over the title. Composed: on the names panel's top edge, far from the title.
- C4 [B] WORLD MAP place. Painted: inside the panel, in a foot plate. Composed: outside the panel, alone at the foot of the screen (sideways: in a right column).
- C5 [R] The painted BACK word button is gone; Back is the arrow box. M78 (LR455): "Back is the arrow box." The foot plate so holds WORLD MAP alone.
- C6 [R] Back arrow on the iPad and the sideways phone. Painted: none on those two (a BACK button instead). Composed: the arrow box. M78, as C5.
- C7 [B] Back arrow place. Painted (upright): inside the header plate at its left, 57 by 44 pt; (computer): top left of the screen, 158 by 79 px. Composed: in the full-width bar, 48 by 48 pt and 67 px.
- C8 [B] Panel size on the wide shapes. Painted: about 562 pt wide on the sideways phone, 736 on the iPad, 1094 px on the computer, wider than tall. Composed: a narrow column, 361 pt and 480 pt (my PROPOSAL: one readable column). The upright phone matches (about 356 pt each).
- C9 [B] Backdrop. Painted: the Ending painting in full light round the panel. Composed: the painting darkened (my PROPOSAL 4); the placeholder floor today.
- C10 [C] Scrollbar at the right of the well. Painted: a track with a thumb. Composed: none. M78: "the title over an empty panel"; the list gives the scroll to "the credit names, once there are any". A thumb over nothing tells the player there is more to read.

## Size and weight

- C11 [B] Title. Painted capitals 30, 32, 50 pt and 75 px. Composed 18.9 pt and 26.4 px: about 0.6 of the painted on the upright phone, a third on the iPad and the computer.
- C12 [B] WORLD MAP plate. Painted 195 by 46, 245 by 41, 389 by 75 pt, 566 by 99 px. Composed: the dock's lone button, 361 by 56 on the upright phone (wider than painted, word smaller), smaller than painted on the iPad and the computer.
- C13 [B] WORLD MAP word. Painted capitals 19, 20, 36 pt and 49 px (0.41 to 0.49 of the plate). Composed 12.8 pt and 18.2 px (0.23).
- C14 [B] Crest. Painted: 1.05 to 1.26 of the title's width (about 197 pt on the upright phone, 398 on the iPad; MEASURED off the sheets), thin. Composed: about 251 pt and 293 pt whatever the title's width, with heavy leaves: too big on the upright phone, too small on the iPad, and two to three times the small title on both.

## Trim

- C15 [K] Scrollwork flourish rules at the top and foot of the well. No kit piece (`timer.flourish` is the nearest; `divider` is a plain diamond rule).
- C16 [K] The faint sun emblem in the middle of the empty well. No kit piece.
- C17 [K] The seal's star (KG7), the thin sprigs, the hammered amber gold face, the thick gold Back arrow on a plate: the first three as on the Ending (E13 to E15); the arrow is wanted here (M78).
- C18 [B] Header plate and foot plate as framed parts of the panel, each with its corner rivets, and a hairline rule under the header. Composed: `w.panel(crest=True)` only. The kit has `header.plate`; I did not use it inside the panel.
- C19 [B] Divider under the title (iPad, sideways, computer painted: a long diamond rule the width of the title, with small stars beside the title on the sideways phone). Composed: none.

Counts: B 13, K 3, R 2, C 1, F 0.

## How I would rebuild each B, and what I need

- C1 to C4, C18: one `panel` per shape with three bands: header plate (crest on its top edge, title centred, hairline under), well, foot plate (WORLD MAP centred, gold). Need: G2R-13's header part usable inside a panel (crest, centred title, divider) and a foot band part; if they come as one "framed page" part, I use that.
- C7: the arrow box inside the header plate at its left on the three touch shapes, 48 pt floor kept; on the computer at the top left of the screen as painted. Need: the header part to take a Back box at its left without pushing the title off centre.
- C8: panel at the painted widths on sideways, iPad and computer; when names come, they stand as one centred column inside it with the flourish rules above and below. Need: nothing.
- C9: the painting in full light; the panel's own dark face carries the contrast. Need: nothing (the art is owed).
- C11, C19: title at the painted capital height per shape with the long divider. Need: G2R-13's title size per shape.
- C12, C13: WORLD MAP at the painted plate height with a word near 0.45 of it. Need: G2R-13's button kinds.
- C14: crest sized from the title's width (about 1.05 to 1.25 of it). Need: the header part sizes it.

## The moment with no reference

`from_settings` (all four shapes): I carry over the `first_viewing` design (UI46 m5) whole: same panel, header plate, crest, centred title, well. The foot plate is left out (M79: "A later viewing of the Credits shows Back alone") and the well runs down to the panel's foot. It stands over the caller's floor, not the Ending painting (M80: Credits open from Settings only).

## After G2R-13 Part 1 (10:20 PM MT): each B, its part and its size

Sizes are Part 1's named values (upright phone, sideways phone, iPad in pt; computer in px). I type none of them into the module.

- C1, C2, C3, C18: one tall panel with a head of the first form (point 20): the seal on the panel's top edge, lapping it by 0.35 of its height; the word under it straight on the panel; the diamond rule under the word. The header bar of LR332 (6) L4 goes (point 23 replaces it). The Credits are named in neither point 23 nor point 27: OPEN 5.
- C4: a foot band inside the panel holding WORLD MAP (the digest's row 25, a library part). OPEN 7.
- C7: the Back box 48, 48, 64, 72 (point 13), inside the head at its left; on the computer at the screen's top left. OPEN 6.
- C8: the panel at the painted widths on the sideways phone, the iPad and the computer. No new part.
- C9: no dim layer in the finale. OPEN 8.
- C11: the title in `display` by fit, 46, 34, 64, 77 (points 7, 8). The painted upright capitals of 30 pt are a size of 44: the table's 46 at its first or second step.
- C12, C13: WORLD MAP as a gold `main`, 56 / 32, 52 / 28, 80 / 38, 102 / 56 (points 13, 18), the word by the library's ladder (point 14).
- C14: the seal 57, 43, 80, 97; the crest as wide as the word, give or take a tenth (point 21).
- C19: the diamond rule under the word (point 20: "where content follows").
- The names, when Brandon gives them: Vollkorn Medium, in `body` 16, 16, 20, 28 (point 6 names credits; point 7).
- K lines (C15 to C17): `STAND-IN` in the layout (point 1).

My PROPOSALS in the module (point 2):
- 1, the painting darkened behind the panel in the finale: falls (C9). The menu floor from Settings: OPEN 8.
- 2, WORLD MAP in the very box the Ending's CONTINUE had: falls. It goes inside the panel's foot band, as painted (C4).
- 3, a later viewing has no foot band, and the panel takes its room: stands, by M79 and point 5.
- 4, the names in one narrow column with the crest on the names panel: falls (C3, C8). The panel takes the painted width and the crest stands over the title.

`from_settings` (point 5): no painting. Laid by this part's tables in the arrangement of `first_viewing` on the same shape, without the foot band (M79); its sheet says `no reference`.

What remains open is in `out/campaign_ending/look/OPEN.md`, lines 5 to 8.
