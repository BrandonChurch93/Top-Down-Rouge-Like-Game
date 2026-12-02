# Look review: Codex: Achievements against its references

Codex layout writer, 10:26 PM MT, Mon Nov 30, 2026. No rebuild yet: sizes come with G2R-13.
Labels: every line below is MEASURED by eye on the side-by-side sheets in this folder (reference left or top, composed right or bottom, one scale), unless it says STATED, UNKNOWN or PROPOSAL. Sizes "about" are read off the sheet, not from a ruler.
Letters: R a ruling says so; F a floor cannot be held otherwise; C the plan corrects the painting's content; K the kit lacks the piece; B to be rebuilt to the reference. MATCH lines carry no letter.

Sheets: `list_save_a_{upright_phone,sideways_phone,ipad,computer}.jpg` (4), made again from the 9:45 PM pictures.
References: Round 6 clean in `r6_drafts/references/drafts/round-6/clean/`: UI79-3_m1 take 2 (upright), UI79-4_m1 take 2 (sideways), UI79-2_m1 (iPad), UI79-1_m1 (computer).

## The Codex shell (the same lines stand in all three DIFF.md files; counted once)

Arrangement
- S1 [B] Header. Painted: one riveted iron plate, Back at the left, the crest (wax seal on laurel) and CODEX in gold beside it. Ours: a plain bar, Back, CODEX at the left, no crest (STATED LR332 (6) L4, which the lead says G2R-13 changes). Rebuild: the library's menu header as G2R-13 rules it. Need: that header part. Built with (G2R-13 Part 1): `chrome.header()` in the crest form, point 23: plate 72, 52, 96 w, 128 w high; seal 30, 30, 40 w, 56 w astride the top edge; rule with a diamond under the word; wallet plate 34, 34, 46 w, 64 w with its figure in `number`. Sideways phone: point 24's short form (seal at the word's left, no rule, 52).
- S2 [B] Tabs on the sideways phone, iPad and computer. Painted: the three tabs stand in the header's row, right of CODEX. Ours: a row of their own under the header (56 pt of the sideways phone's 390). Rebuild: tabs in the header row on the three wide shapes. Need: the header part takes a row of tabs between the title and the wallet; and a word from the lead, because draft D8 centres the title under the crest and the painted Codex has crest and title at the left with the tabs beside them. Built with (G2R-13 Part 1): Tabs in `tab` (plate / word 52 / 18 on the sideways phone by correction 1, 60 / 26, 72 / 35; points 13, 14) in the header's row; the header spans part of the width by point 26. Whether the tabs may stand in that row is OPEN Q1.
- S3 [F] Tabs on the upright phone, Armoury only. Painted (UI77-1): CODEX and the three tabs share the header row. Ours: tabs in their own row (as painted on UI78-3 and UI79-3). With the wallet (WL) the row has 390 - 32 margins - 48 Back - about 95 CODEX - about 105 wallet = about 110 pt for three tabs whose floor is 88 pt each (rules.json `tab.min_w`).
- S4 [R] Wallet pill at the header's right end. Not painted; ours has it. WL (RULINGS-6 Part 3 head).
- S5 [B] The count (`0 of 9`, `5 of 176 met`). Painted: in the header's right end on the upright phone, at the end of the tab row on wide shapes. Ours: wide shapes as painted; upright a small pill on a row of its own under the tabs (about 36 pt lost), because WL holds the header's right end. Rebuild: the count as a plate on the top edge of the content panel, no row of its own. PROPOSAL. Need: a panel that takes a pill on its top edge. Built with (G2R-13 Part 1): The count in `number` (18, 18, 24, 38) on a pill 24, 22, 40, 47 high on the panel's top rail (point 33's pill). OPEN Q2.

Size and weight
- S6 [B] CODEX. Painted capitals about 21 pt high on the upright phone; ours about 15. Size by G2R-13. Built with (G2R-13 Part 1): `title`: 28, 28, 48 w, 72 w, steps 1.0, 0.86, 0.72 (points 7, 8).
- S7 [B] Tab words, upright phone. Painted about 16 pt in a narrow bold serif; ours 13 pt in equal thirds (M67). Re-ruled at 10:24 PM (G2R-13 Part 1, corrections, point 9): MEASURED, ARMOURY, BESTIARY and ACHIEVEMENTS at 15.3 pt are 80, 76 and 125 pt wide and fit one row with 10.6 pt at each side when each tab is as wide as its word asks. Built with (G2R-13 Part 1): `tab` 52 / 18 stepping to 15 (corrections 5 and 9): three tabs in one row, each as wide as its word asks.
- S8 [B] Tab words and tab height, wide shapes. Painted words about 20 pt on plates about 40 pt high; ours 15 pt. Size by G2R-13. Built with (G2R-13 Part 1): `tab`: 52 / 18 sideways (correction 1), 60 / 26 iPad, 72 / 35 computer; the word steps by point 14 and gives up side room by point 17.
- S9 [B] Back. Painted: a gold-rimmed plate with a thick gold arrow about 28 pt long. Ours: an iron box with a thin pale arrow about 16 pt. Need: the library's Back with the bold gold arrow (draft D8, LR-K5). Built with (G2R-13 Part 1): Back box 48, 48, 64 w, 72 with the bold gold arrow (points 13, 23; LR-K5).

Trim
- S10 [B] Panels. Painted: every block of content sits in an iron panel with a rust-gold rim and corner rivets. Ours: content on the bare floor or in thin strips. Rebuild: grid, list, detail and entry text each in a panel. Need: a library panel as high as its rows. Built with (G2R-13 Part 1): `w.panel()` on the panel frame (slice about 29 pt, point 43); a head on a panel is point 20's first form.
- S11 [K] Chosen tab. Painted: hammered amber face with a darker edge and rivets. Ours: flat yellow. Kit gap: face of the gold plate (KIT-GAPS.md).
- S12 [B] Scroll bar. Painted: a short amber thumb in a slim track inside the panel's right edge. Ours: a long bar outside the content, as high as the list. Rebuild: the Scroll's bar inside the panel. Need: confirm the Scroll can draw its bar inside a panel's rim. Built with (G2R-13 Part 1): G2R-8's bar (live with the stamp, point 42), drawn inside the panel's rim.

## Achievements, `list_save_a`

Arrangement
- A1 [F] Upright phone, rows in view. Painted: all nine rows in view, about 75 pt each (sheet: 864 px for nine rows at 1.282 px per pt), with the task lines near 10 pt. Ours scrolls (M73: nine tasks scroll in a fixed frame). At the floors a row needs a name line (18), two task lines at the 11 pt floor (2 x 14), bar and count (16) and 16 of padding: 78 pt; nine rows and eight 8 pt gaps are 766 pt against about 600 pt of body. Nine in view cannot be held; six or seven can.
- A2 [B] Upright phone, row height. Ours: rows of 143 to 169 pt, four in view. Rebuild: rows of about 90 pt in the painted order (A3), six or seven in view. Need: the ruled sizes; a row card with a thin rim (A14). Built with (G2R-13 Part 1): Row on `plate.row` (point 39): emblem; name in `name` (18, 18, 26, 42); task in `small` Bold (14, 14, 18, 26) at 1.1 pitch (point 10); bar; count in `value` (16, 16, 22, 34); prize in a picture tile (point 29); `Reward:` in `fine` gold over the prize's name in `small` Bold. Reckoned height on the upright phone about 97 pt (22 + 31 + 10 + 18 + 16): six rows in view.
- A3 [B] Row order, all shapes. Painted, left to right: round emblem, a vertical divider, a middle column (name, task, bar, count under the bar on the upright phone or inside the bar on iPad and computer), the prize picture tile, then `Reward:` over the prize's name (right column on upright and computer, under the tile on iPad). Ours: emblem, name and task, the tile at the top right, bar and count on a line of their own across the row, the Reward line at the foot. Rebuild to the painted columns. SM 505 (upright: "progress on its own line") holds: the bar and count are their own line in the middle column. Built with (G2R-13 Part 1): As A2; all words Vollkorn Bold (point 6).
- A4 [B] Sideways phone, the list. Painted: two columns of short rows (five and four) beside the pane. Ours: one column, three rows in view. Rebuild: short rows (emblem, name, task, count pill, tile, Reward) in two columns if the name holds in two lines at the ruled size, else one column of rows about 64 pt; the list scrolls (SM 505: "Scroll short task list beside the selected prize"). Built with (G2R-13 Part 1): A2's parts in short rows; two columns only if the count shows name and task hold at `name` and `small`; else one column (F with the measure).
- A5 [F] Sideways phone, nine in view. Painted task lines are about 8 pt (floor 11). With the tabs in the header row the body is about 300 pt: four rows of 64 pt per column, eight of nine in view at best.
- A6 [B] Sideways phone, the pane. Painted: the prize large (about 150 pt), a laurel with a padlock under it, the name, the task, a wide bar with `3 of 80` inside, a gold `Reward:` plate at the foot. Ours: the prize in a framed tile, name, task, Reward line; no bar, no plate. Rebuild to the painted pane. Need: a bar that takes its count inside; a gold plate that is not a button; the laurel with a padlock (K if the kit has none). Built with (G2R-13 Part 1): The prize free on the panel; name in `head` (24, 24, 40, 55); task in `body` (16, 16, 20, 28); bar with its count in `number` inside; the Reward line on a gold plate that is not a button (a library plate; K if none).
- A7 [B] iPad. Painted: two columns, all nine in view, rows about 126 pt. Ours: two columns, rows about 172 pt, three and a half in view, scrolls. Rebuild: painted row (count inside the bar, `Reward:` and name under the tile); nine in view fits (five rows of 126 pt in about 800 pt of body). Built with (G2R-13 Part 1): A2's row at the iPad's sizes: name 26, task 18, count 22 inside the bar; reckoned 127 pt a row (painted about 126): nine in view.
- A8 [B] Computer. Both: two columns, nine in view. Ours: flat rows with a void between the task and the tile, short bar, small type. Rebuild: the painted row (A3) at the ruled computer sizes. Built with (G2R-13 Part 1): A2's row at the computer's sizes: name 42, task 26, count 34 inside the bar; reckoned about 187 px a row, five rows 979 px with gaps: more than the body. Nine in view on the computer then falls to M73's scroll (F, shown by the count).
- A9 [B] The first row. Painted: Dawnbringer wears a gold ring on every shape. Ours: a ring on the sideways phone only, where the row fills the pane. UNKNOWN whether the painted ring is a choice or focus; nothing opens from a row on the other shapes. PROPOSAL: ring only where a row is chosen (sideways) or holds the controller's focus; the lead to rule. Built with (G2R-13 Part 1): OPEN Q6.
- MATCH: five rows and four in the two columns on iPad and computer; the nine names, tasks and prize names; the padlock on each prize.

Size and weight
- A10 [B] Voice. Painted: name in gold bold serif, the largest word in the row; task and prize name in white bold serif. Ours: name 18 pt, task in thin grey sans 14 pt, Reward in gold sans. Rebuild in the ruled voice and sizes (draft D6). Built with (G2R-13 Part 1): Point 6 (one voice, Vollkorn; Bold for names, numbers, lines), point 7's roles as in A2.
- A11 [B] The count. Painted: large white numerals (about 16 pt) under the bar, in a pill on the sideways phone, inside the bar on iPad and computer. Ours: at the row's right end, small on the computer. Rebuild with A3. Built with (G2R-13 Part 1): `value` (16, 16, 22, 34); on the sideways phone on `pill.dark`.
- A12 [B] The bar. Painted: about 150 pt long on the upright phone with a blue fill and a pale rim. Ours: about 150 pt, amber fill, thin. Rebuild: the painted bar. Need: the library's word on the bar's fill colour and a taller bar (count inside on wide shapes). Built with (G2R-13 Part 1): G2R-8's bar (point 42); its fill as the library draws progress.
- A13 [B] The prize tile. Painted: about 75 by 62 pt with the knight filling it, the padlock at its corner. Ours: 90 by 52 pt with the knight small inside a double frame. Rebuild: picture fills the tile. Need: a picture tile with a thin rim. Built with (G2R-13 Part 1): Picture tile, point 29: one thin rim, the picture to the rim less half of `S.pad_s`; the padlock at its foot (point 30: the prize in full colour).
- A14 [R] `- of 18`, `- of 6`, `- of 1`, `- of 250,000`, `- of 176`. Painted `0 of 18` and so on. FX and M72: a dash where no checked save holds the value.

Trim
- A15 [K] Emblems. Painted: nine round medallions about 56 pt (banner, horse, crown, anvil, crossed swords, heart, flames, skulls, book) in a gold ring. Ours: a 44 pt square ART placeholder. The nine emblems are not drawn.
- A16 [K] Dye swatch on the prize tile (three dye prizes). Painted: a bright swatch chip at the tile's corner. Ours: a chip cut from the dye picture (placeholder). Three swatches owed.
- A17 [B] Row frame. Painted: one iron plate with a gold hairline, a vertical divider after the emblem and before the Reward column. Ours: a thick double-framed card with no dividers. Need: a row card with a thin rim; `w.divider` upright. Built with (G2R-13 Part 1): `plate.row` (point 39) with upright hairlines.
- A18 [B] Diamond rules above and below the pane's bar on the sideways phone: none in ours. `w.divider`. Built with (G2R-13 Part 1): `w.divider`.

## Moments with no reference

- `one_done`, `list_save_b`, `list_scrolled`: the UI79 design carried over on every shape. `one_done` differs only as M73 rules: bar full, a tick in place of the padlock, `{count} of {count}`, no claim button. `list_scrolled` is the same list at its end (phones only).

## After G2R-13 Part 1 (read 10:19 PM MT)

Proposals of mine that depart from the painting and fall (point 2):
- The bar and count on a line of their own across the row, and the Reward line at the row's foot (A3).
- The prize in a double-framed tile in the sideways pane (A6).
- One column on the sideways phone (A4), unless the count shows two columns do not hold at the ruled sizes.
- No ring on the first row at rest (A9): falls unless Part 2 names it; OPEN Q6.

Changed by the ruled sizes: on the computer nine rows in view no longer fit at `name` 42 and `small` 26 (A8); the list scrolls there too (M73).
Questions struck, answered by Part 1: header (points 23, 24); sizes and voice (points 6, 7); the tile and the padlock (points 29, 30).
Still open: Q1, Q2, Q6 in `out/codex_armoury/look/OPEN.md`.

## Counts

This screen: R 1, F 2, C 0, K 2, B 13 (total 18). Shell (shared, counted once for the three): R 1, F 1, C 0, K 1, B 9 (total 12).
