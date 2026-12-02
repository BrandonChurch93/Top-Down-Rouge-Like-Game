# Revive prompt (FALLEN): reference against composed (look review)

Results layout writer, Mon Nov 30, 2026, 9:45 PM MT. Labels: MEASURED, STATED, UNKNOWN, PROPOSAL.

Sheets: 4 in this folder, all opened (MEASURED): `revive_prompt` on the computer, the iPad, the upright phone and the sideways phone against Round 6 UI65-1, -2, -3 m1 and UI65-4 m1 take 2. Every shape has a reference; nothing is carried over.

The composed side is the 9:03 PM MT picture; the module has not changed since.

Sizes are MEASURED by eye on the sheets, good to about one part in ten, in pt of the shape.

Letters: R a ruling; F a floor; C the plan corrects the painting; K the kit lacks the piece; B to be rebuilt. Under each B: `->` how, and what the library must give.

## 1. Arrangement

- A1 [B] Place on wide shapes. Painted: the panel at the right of the rider, level with him, its edge about 1 L from his ring (computer 78 pt, sideways phone 52 pt). Composed: at the far left of the field, low, 373 pt from the rider on the computer; on the sideways phone in the lower left corner.
  -> Beside the rider and level with him, 1 L clear of his ring (LR153: "side placement on wide screens"). My rule `the side away from the nearest foe` put it left; PROPOSAL now: the right side as painted, the left only when the right would cover a boss or a chest. Library: `side_panel(within=, side=)` already takes the side; I need the rider's ring box from the HUD module.
- A2 [B] Panel size. Painted: computer 718 by 383; sideways phone 306 by 213; upright 342 by 264. Composed: computer 526 by 340; sideways 295 by 202; upright 357 by 300.
  -> The painted size on the computer; the phones are close and follow the button sizes of A3. Sizes from G2R-13.
- A3 [B] Buttons. Painted: two of equal width side by side (computer 317 and 291 by 84; sideways phone 145 each by 75), or stacked at full width on the upright phone (287 by 47). Composed: `Fall` half the width of `Rise again` (computer 157 against 307; sideways 90 against 159), 54 high on the phones.
  -> Two equal buttons; on the sideways phone the tall kind (75). Library: equal shares in `side_panel` (or `buttons_widths(..., equal=True)`), and the tall button kind of G2R-13.
- A4 [B] The line under the title. Painted: one line on every shape. Composed: two lines on the sideways phone, with `this run: 1` alone on the second (against my own rule).
  -> A panel as wide as painted (306) with the line at the ruled size holds it on one line at Text size 100%; two lines only at the larger text sizes.
- A5 [R] The field's edges. Painted: no tint. Composed: a dark red vignette at the screen's edges (R36, LR369: "the field freezes under a crimson-dark vignette at the screen's edges only").
- A6 [R] HUD numbers. Painted: Level 21, 624, 2,504, 07:42. Composed: dashes and 05:00, with 0 / 150 as painted (R35, LR368).
- A7 [B] The field under the prompt. Painted: a dense crowd at play scale (some sixty foes, each about half a rider high). Composed: eight foes, each as large as the rider. This is the HUD module's field fixture, not my module; I name it here because the prompt reads against it.
  -> The HUD writer's field at the painted scale. Need: the lead's word to the HUD writer.

## 2. Size and weight

- S1 [B] Title. Painted word width: computer 363, sideways 154, upright 203. Composed: computer 212, sideways 120, upright 184.
  -> LR232 size per shape from G2R-13.
- S2 [B] The line under the title. Painted: white serif, about 30 on the computer and 16 on the phones. Composed: grey-white sans, about 17 on the computer and 15 on the phones.
  -> The ruled size and style.
- S3 [B] Button words. Painted: mixed case, about 38 to 40 on the computer, 30 on the phones. Composed: 22 on the computer, 19 and 17 on the phones.
  -> Sizes from G2R-13. `Fall` at the same size as `Rise again`, not a step smaller.

## 3. Trim

- T1 [B] Divider. Painted: a long rule with a four-point star under the title (upright 238 wide). Composed: a short rule with a diamond (113) on three shapes, none on the sideways phone.
  -> The kit's `divider` at the title's width on every shape. Library: the title banner of G2R-13.
- T2 [K] Crest. Painted: thin dark-gold sprigs, a seal with an eight-point star, the seal half over the frame's top edge. Kit: fat pale leaves, a blank seal (KG7).
- T3 [K] The fallen rider. Painted on the computer: the knight and horse lying down. Composed: the rider standing. Art owed (a fallen pose); no kit or catalogue piece today.
- T4 [B] The red ring. Painted: a red ring on the ground round the rider (a filled disc on the computer and the sideways phone, a ring with four points on the upright phone). Composed: none. UNKNOWN: I found no plan line for it.
  -> A red ground ring by code under the rider, until it is painted with the fallen pose. Need: the lead's word that it stands; then the art order.
- T5 [K] Panel frame and button faces. Painted: heavy iron frame with large corner rivets; hammered amber gold on `Rise again`. Kit: thinner frame, flat yellow.
- T6 [R] The Pause box and the HUD plates are drawn by the HUD module in its frozen state (R35 for the values). Their look against the painting is the HUD writer's sheet, not mine.

## Counts

R 3, F 0, C 0, K 3, B 10.

## After G2R-13 Part 1 (added 10:23 PM MT)

The composed side of the sheets is now the 10:20 PM MT picture (the run passed: exit 0 at the three text sizes, 0 misses at the longest values, MEASURED). The module had not changed, so the picture is the same.

What each B is built with (pt; upright phone, sideways phone, iPad, computer). `Q` numbers are in `out/victory/look/OPEN.md`.

| B | Part and size | Point |
| --- | --- | --- |
| A1 | `chrome.side_panel(side='right')`, level with the rider, 1 L clear of him; below him on the upright phone (LR153) | 1 |
| A2 | The panel is as large as its content at the table's sizes asks; frame slice 29 | 7, 43 |
| A3 | `Rise again` `main` and `Fall` `second`: side by side at one height, the taller kind's (52, 80, 102), equal widths first; stacked at one width on the upright phone (56 and 52). Words 32/28, 28/24, 38/30, 56/45, one step for the pair. The painted 75 pt plates on the sideways phone give way to the table (point 3) | 13, 14, 16 |
| A4 | The line in `label` 20, 18, 26, 32 Bold; two lines on the phones (Q13); no last word alone | 7, 41 |
| A7 | Not my module (the HUD's field). No blur under the panel; the HUD's readouts stand at full strength | 34, 35 |
| S1 | `display2` 32, 26, 44, 56, or `display` by fit as painted: Q10 | 7, 8 |
| S2 | As A4 | 6, 7 |
| S3 | As A3; mixed case as the keys have it | 13, 14 |
| T1 | The rule with a diamond under the word, as wide as the word; the painted star goes on the kit list | 20 |
| T4 | The red ring by code as STAND-IN: Q11 | none |

My proposals that fall (point 2): the panel on the side away from the nearest foe (the right, as painted); the one-line rule for the line under the title (Q13). Standing because a ruling or the painting has the same: the vignette by code (R36); the panel level with the rider and 1 L clear; no damage numbers on the frozen field.

Counts after Part 1: R 3, F 0, C 0, K 3, B 10.
