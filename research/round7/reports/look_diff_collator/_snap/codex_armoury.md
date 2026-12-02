# Look review: Codex: Armoury against its references

Codex layout writer, 10:26 PM MT, Mon Nov 30, 2026. No rebuild yet: sizes come with G2R-13.
Labels: every line below is MEASURED by eye on the side-by-side sheets in this folder (reference left or top, composed right or bottom, one scale), unless it says STATED, UNKNOWN or PROPOSAL. Sizes "about" are read off the sheet, not from a ruler.
Letters: R a ruling says so; F a floor cannot be held otherwise; C the plan corrects the painting's content; K the kit lacks the piece; B to be rebuilt to the reference. MATCH lines carry no letter.

Sheets: `early_*.jpg`, `later_reveal_*.jpg` on four shapes (8).
References: Round 6 clean in `r6_drafts/references/drafts/round-6/clean/`: UI77-1_m1 take 2, UI77-1_m2 take 2 (upright), UI77-2_m1 take 2, UI77-2_m2 take 2 (sideways). Round 5 for iPad and computer (Round 6 redrew the phones only): UI42-2_m1, m2 (iPad), UI42-1_m1, m2 (computer), copies in `/tmp/codex_ref/`.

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

## Armoury, `early` and `later_reveal`

Arrangement
- W1 [B] Sections. Painted: a row of four sub-tabs (Weapons, Evolved Forms, Relics, Fusions) over one grid that shows the chosen section. Ours: the four sections as strips in one scrolling list (STATED in the list entry: "scrolls: the four sections as one list"). Rebuild, PROPOSAL: the four sub-tabs as a jump row over the one list (as the Bestiary's land row), so the painted row stands and `sections_scrolled` still holds. The lead to rule. Need: the chip row at sub-tab size. Built with (G2R-13 Part 1): A row of `chip` (40 / 18, 36 / 16, 48 / 22 w, 60 / 30 w; point 13) over the one list; inside the list a `rules` section head in `section` (16, 16, 26, 39; point 33) before each section. OPEN Q3.
- W2 [B] Grid columns. Painted: five columns of large cells on every shape, three rows in view. Ours: five on the upright phone, four on the sideways phone, six on iPad and computer, with section strips between. Rebuild: five columns on every shape. Built with (G2R-13 Part 1): Picture tiles (point 29), five columns.
- W3 [B] Split on wide shapes. Painted: grid panel and detail panel each about half the width and the full body height. Ours: on the computer the detail holds two short groups and a void under them; on the sideways phone the grid is 45%. Rebuild: two panels, painted shares; the detail's parts at painted size fill it. Built with (G2R-13 Part 1): Two `w.panel()` boxes (point 43).
- W4 [B] Detail head. Painted: picture tile at the left; name, a rule, the material pill under the name, the description. Ours: the material pill above the name, no rule. Rebuild to the painted order. Built with (G2R-13 Part 1): Name in `head` (24, 24, 40, 55), gold capitals; rule with a diamond; the material on a small pill under the name (form (d)'s `material`); description in `body` Medium (points 6, 7).
- W5 [B] Recipe group. Painted: a boxed group with its heading pill on the top edge; three tiles with a gold plus and arrow; a name under each tile; the recipe in one or two bold centred lines (`Greatsword at rank 5 with Whetstone`, `Rank 5 and a chest`). Ours: a heading strip, three small cells with no names, a white plus and arrow, a headline and a hint sentence at the left. Rebuild to the painted group. Need: a group box with a pill on its top edge. Built with (G2R-13 Part 1): Point 33's `pill` head (pill 24, 22, 40, 47, word in `section`) on the top rail of the group's own box; picture tiles (point 29); a name under each in `small` Bold; the recipe lines in `body` Bold, centred (point 41).
- W6 [B] `early`, the chosen entry. Painted: Greatsword chosen, its recipe lit (Greatsword + Whetstone to Crimson Oath), and under it a dark card `Not yet found` over `Found on Borderland Keep • Level 5`. Ours: an unmet found weapon chosen, so the whole detail is dark. Rebuild: Greatsword chosen as painted; the dark card for the first found weapon under its recipe. UNKNOWN what the dark card under Greatsword's detail means to the player; PROPOSAL: it is the next weapon to find. The lead to rule. Built with (G2R-13 Part 1): Greatsword chosen. The dark card: OPEN Q4.
- W7 [B] `later_reveal`, the recipe. Painted: Pyre Nova + Hourglass to Pyre of Kings, all three lit and named. Ours: the relic lit, the result dark with `Not yet found` and the general hint. My rule (a result stays dark until it is made once) stands in no plan line I can name; the list names the recipe whole. Rebuild: the recipe lit and named, with its recipe line. Built with (G2R-13 Part 1): Lit and named in a base weapon's recipe. OPEN Q5.
- W8 [C] `later_reveal`, the fusion group. Painted under Pyre Nova: Knight's Lance + Iron Bulwark to Unbroken Charge, which is not Pyre Nova's fusion. Ours: Pyre Nova's own pair. SM 483 keeps Knight's Lance + Iron Bulwark in the fusion section (ours: `sections_scrolled`). The painted group's look stands.
- W9 [C] Sideways `later_reveal` take: a line `Revealed: 12 / 15 Fusions (80%)`. No key holds it; not drawn.
- W10 [B] The revealed weapon's line. Painted: `Revealed. Buy it in the Store or Loadout.` in a pill plate under the description. Ours: a gold line with a coin. Rebuild: the pill plate, no coin. Built with (G2R-13 Part 1): The line in `small` Bold on `pill.dark`; no coin.
- W11 [B] Revealed cells. Painted: Pyre Nova and Rune Stones lit, no mark. Ours: lit with a coin at the corner (my PROPOSAL, so a revealed thing differs from an owned one). Rebuild: no mark, as painted; the detail says it. Built with (G2R-13 Part 1): No mark; point 30 (a thing the player may know stands in full colour).
- MATCH: grid over detail on the upright phone, grid beside detail on wide shapes; the wallet number; the names and the description.

Size and weight
- W12 [B] Cells. Painted: about 70 pt on the upright phone with the picture filling about 85% of the cell. Ours: about 62 pt with the picture at about 55% inside a double frame. Rebuild: picture fills the cell. Need: a cell with a thin rim. Built with (G2R-13 Part 1): Picture tile, point 29.
- W13 [B] Detail picture. Painted: a parchment tile about 95 pt with a gold frame. Ours: a dark tile about 70 pt (45 on the computer). Need: a parchment picture tile. Built with (G2R-13 Part 1): The picture in `well.art` on parchment (form (d)'s well) with the thin gold rim.
- W14 [B] Name. Painted: gold capitals about 26 pt, the largest word on the screen. Ours: white mixed case in `head`. Rebuild: gold capitals at the ruled size. Built with (G2R-13 Part 1): `head` (24, 24, 40, 55), gold capitals.
- W15 [B] Recipe tiles. Painted about 62 pt; ours about 52 (35 on the computer). Recipe line painted bold about 15 pt; ours a 14 pt grey sentence. Built with (G2R-13 Part 1): Picture tiles (point 29) as large as the group's width gives three and two marks; the line in `body` Bold.
- W16 [B] Locked cells. Painted: a padlock about 28 pt at the centre (UI77-1) or a clear dark shape with a padlock (UI77-2, UI42). Ours: a near-black picture with a small padlock at the corner. Rebuild: the dark shape clearly seen, padlock at painted size. Need: the library's word on how a dark shape is drawn so it reads on the dark cell. Built with (G2R-13 Part 1): Point 30: a found weapon not yet found is its silhouette with the padlock at its foot (the plan keeps it unknown: `menu.codex.unmet`); a light dim of the ground, not near-black.
- W17 [B] Computer. Ours reads at about half the painted size throughout (cells, names, recipe). Size by G2R-13. Built with (G2R-13 Part 1): The computer's own scale (points 7, 12): `head` 55, `name` 42, `body` 28, `section` 39.

Trim
- W18 [B] Rule with a diamond under the name; the material pill flanked by rules on the sideways phone. None in ours. `w.divider`. Built with (G2R-13 Part 1): `w.divider`.
- W19 [B] Plus and arrow. Painted: bold gold. Ours: thin white. Need: gold plus and arrow marks at tile size. Built with (G2R-13 Part 1): Gold plus and arrow marks at the tile's height (library icons; K if none).
- W20 [B] The dark card. Painted: a card with a locked tile, an upright divider, two lines. Ours: a headline and a line with a padlock glyph. Rebuild: the card. Built with (G2R-13 Part 1): A `plate.row` (point 39) with a picture tile, an upright hairline, `menu.codex.unmet` in `name` and the place in `body`.
- W21 [K] Sub-tab and cell faces: the painted chosen sub-tab is hammered amber; the chosen cell has a bright gold ring with a glow. Ours: flat amber; thin ring. Kit face (KIT-GAPS.md).

## Moments and shapes with no reference

- iPad and computer: Round 5's UI42-2 and UI42-1 carried (same design as UI77).
- `later_reveal_recipe`: the UI77 detail with the recipe group of the list's Greatsword recipe.
- `sections_scrolled`: UI77's grid panel, scrolled to Relics and Fusions (W1).
- `focus_entry`, `focus_tab`: UI77 with the library's focus ring.

## After G2R-13 Part 1 (read 10:19 PM MT)

Proposals of mine that depart from the painting and fall (point 2):
- A coin at the corner of a revealed cell, and the coin on the `Revealed. Buy it...` line (W10, W11).
- An unmet found weapon as the chosen entry in `early` (W6). Greatsword is chosen.
- "A result stays dark until it is made once" for the evolved form inside a base weapon's recipe (W7). It is lit and named there. For the form's own cell and for fusions the plan's hint keys still say unmet (STATED `GAME-PLAN-text.md` 536 to 538): OPEN Q5.
- Section heads as full-width strips with rivets (W1): they become a chip row and `rules` heads (OPEN Q3).
- Near-black locked pictures with a corner padlock (W16): re-ruled by point 30.

Questions struck, answered by Part 1: the header's form (point 23, 24); every size (points 7, 13); the voice (point 6); how a locked thing is drawn (point 30); the form of a section head (point 33); my note on a locked and chosen cell under G2R-2 point 5 (point 30 re-rules it).
Still open: Q1, Q3, Q4, Q5 in `OPEN.md` in this folder. Answered at 10:24 PM (corrections, point 9): the upright tabs are as wide as their words ask at 15 pt; M67's 13 pt is re-ruled.

## Counts

This screen: R 0, F 0, C 2, K 1, B 18 (total 21). Shell (shared, counted once for the three): R 1, F 1, C 0, K 1, B 9 (total 12).
