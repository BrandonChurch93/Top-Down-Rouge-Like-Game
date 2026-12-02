# Look review: Codex: Bestiary against its references

Codex layout writer, 10:26 PM MT, Mon Nov 30, 2026. No rebuild yet: sizes come with G2R-13.
Labels: every line below is MEASURED by eye on the side-by-side sheets in this folder (reference left or top, composed right or bottom, one scale), unless it says STATED, UNKNOWN or PROPOSAL. Sizes "about" are read off the sheet, not from a ruler.
Letters: R a ruling says so; F a floor cannot be held otherwise; C the plan corrects the painting's content; K the kit lacks the piece; B to be rebuilt to the reference. MATCH lines carry no letter.

Sheets: `grid_*`, `entry_*`, `land_page_*`, `land_rule_entry_*`, `lord_entry_*`, `elite_entry_*` on four shapes (24). All 24 opened.
References: Round 6 clean in `r6_drafts/references/drafts/round-6/clean/`: UI78-3_m1 take 2 (upright), UI78-4_m1 take 2 (sideways), UI78-2_m1 take 2 (iPad), UI78-1_m1 (computer). Round 5 for the entries: UI43-1 to UI43-4, m2 to m6, copies in `/tmp/codex_ref/`.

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

## Bestiary grid, `grid`

Arrangement
- G1 [B] Sideways phone. Painted: five columns by three rows across the whole width, fifteen in view. Ours: eight columns of small cells, two and a half rows. Rebuild: five columns, three rows (SM 484: keep the fifteen slots in view). Built with (G2R-13 Part 1): Picture tiles (point 29), five columns by three rows.
- G2 [R] iPad and computer. Painted: the grid alone across the whole width, five by three. Ours: the grid (four columns on iPad, five on the computer) beside the entry. M69: an entry stands beside the grid on iPad and computer.
- G3 [B] iPad, columns beside the entry. Ours: four columns, cells about 120 pt. Rebuild: the grid at five columns if the cell holds its floor beside the entry, else three rows of four at painted cell size; fifteen slots in view where the body allows. Built with (G2R-13 Part 1): Picture tiles (point 29). Columns beside the entry: OPEN Q8.
- G4 [B] Computer, land row. Painted: all nine lands in one row across the width. Ours: the row is cut at the fifth land by the entry. Rebuild: the land row across the whole body over grid and entry. Built with (G2R-13 Part 1): `chip` 60 / 30 w on the computer (point 13), the row across the whole body.
- G5 [C] Land names. Painted: Sunken Marshes, Ashen Waste, Highdawn Terrace on the phones and iPad. Ours: the catalogue's names (Blackwood Weald, Blighted Mire, Scorched Wastes), as the computer painting has them.
- G6 [R] Chosen cell at rest, upright and sideways phone. Painted: the second cell ringed. Ours: none; on a phone an entry is a full view (M69), so no cell is chosen in the grid.
- MATCH: three columns on the upright phone; the land row scrolling sideways; `5 of 176 met`; five met bodies, the rest dark with a padlock.

Size and weight
- G7 [B] Cells. Painted: about 112 by 115 pt on the upright phone, the body filling the cell. Ours: about 104 by 96 pt, the body at about 60% inside a double frame. Rebuild: body fills the cell. Need: a cell with a thin rim. Built with (G2R-13 Part 1): Picture tile, point 29.
- G8 [B] Land chips. Painted: about 40 pt high, words about 17 pt. Ours: about 30 pt high, words 15 pt. Size by G2R-13. Built with (G2R-13 Part 1): `chip`: 40 / 18, 36 / 16, 48 / 22 w, 60 / 30 w (point 13).
- G9 [B] Unmet bodies. Painted: a dark shape clearly read on a warm brown field. Ours: near-black on a dark cell, hard to see. Need: the cell's warm field; the library's dark-shape drawing lifted against it. Built with (G2R-13 Part 1): Point 30: the silhouette with the padlock, on the tile's ground lightly dimmed.

Trim
- G10 [B] Cell field. Painted: a warm brown vignette in a thin gold rim. Ours: a dark tile in a thick iron frame with a second gold line. Need: that cell face. Built with (G2R-13 Part 1): Point 29: one thin rim, no second frame.
- G11 [K] Chosen cell and chosen chip. Painted: bright gold ring with glow; the chosen chip amber or gold-rimmed. Ours: thin ring, flat amber. Kit face.

## Bestiary entries, `entry`, `land_rule_entry`, `elite_entry`

Arrangement
- E1 [B] Picture. Painted: a large framed painting of the land with the body in it (about 45% of the upright phone, the left half on wide shapes). Ours: the cut-out body on a dark tile (25% of the upright phone, a third of the sideways phone). Rebuild: the body laid on its land's painting in a framed panel at painted size. Need: `dk.art` to give the land painting behind a body; UNKNOWN whether a painting of every land is in the index (K where it is not). Built with (G2R-13 Part 1): A framed picture tile (point 29) in a panel; the body on its land's painting: OPEN Q7.
- E2 [B] Text panel. Painted, top to bottom and centred: crest, name, rule with a diamond, the land's name in capitals, the lore, then the class plate straight under the lore. Ours, at the left: name, a gold `Found in ...` line with `SLAIN -` at its right, the lore, a void, the class plate pinned to the foot. Rebuild: centred panel in the painted order, class plate under the lore. Built with (G2R-13 Part 1): A panel with point 20's first form of head: the seal with its sprigs on the panel's top edge (57, 43, 80, 97; the small head 41, 36, 46, 64 w where the room is short; point 21), the name in `head` (M71 and point 7: 24, 24, 40, 55) in gold capitals, the rule with a diamond; the land in `section` capitals; the lore in `body` Medium, centred (points 6, 41); the class plate under it.
- E3 [C] `Found in {land}` and `SLAIN -`. Painted: the land's name alone, no tally. The plan's keys (`menu.codex.lands`, `menu.codex.slain`); the tally is a dash (FX, M72). Rebuild places them as the painted land line: the land in capitals, the tally small beside it.
- E4 [R] iPad and computer. Painted: the entry as a full two-panel view. Ours: the entry beside the grid (M69).
- E5 [B] iPad and computer, inside the entry. Ours on the computer: a tall narrow picture slot beside the text and a void; on iPad a short picture over small text. Rebuild: the painted upright entry (picture panel over text panel) in the entry's column. Built with (G2R-13 Part 1): E1 and E2 in the entry's column. OPEN Q8.
- E6 [B] `land_rule_entry`. Painted: one plate row between the lore and the class plate, an amber `LAND RULE` pill and the rule's name. Ours: a heading strip, the rule's name, the rule's sentence. Rebuild: the painted plate row, with the sentence under it (C: the list's moment asks for the rule sentence). Need: a plate row with a pill at its left. Built with (G2R-13 Part 1): A plate row: `LAND RULE` in `section` on a gold pill, the rule's name in `name`; the sentence in `body` under it.
- E7 [B] `elite_entry`. Painted: two riveted attack plates side by side across the panel, about 40 pt high, words about 17 pt. Ours: two small pills at about 12 pt. Rebuild: the painted plates. Need: an iron plate that is not a button, at that size. Built with (G2R-13 Part 1): Two iron plates 40 pt high with words at 18 (the `small` kind's plate and word, point 13), drawn as plates and not as buttons.
- MATCH: the lore's words; the class words; the gold ground ring under the elite; picture left and text right on the sideways phone.

Size and weight
- E8 [B] Name. Painted: gold capitals about 28 pt. Ours: white mixed case about 20 pt. Rebuild at the ruled size. Built with (G2R-13 Part 1): `head` (24, 24, 40, 55), gold capitals. The painted 28 pt is over the table; point 3 keeps the table.
- E9 [B] Lore. Painted: about 17 pt serif, centred, white. Ours: 16 pt sans at the left (11 on the computer's sheet scale), grey-white. Rebuild in the ruled voice; SM 504 holds (upright: 312 px of lore at 15 px, room for eight lines). Built with (G2R-13 Part 1): `body` Medium (16, 16, 20, 28), centred.
- E10 [B] Class plate. Painted: three cells of one line each (`HEALTH LIGHT`). Ours: two lines in each cell on the upright phone, iPad and computer. Rebuild: one line each; if the three do not fit at the ruled size on the upright phone, two lines stand as F with the measure. Built with (G2R-13 Part 1): Words in `small` Bold (14, 14, 18, 26) on one line.

Trim
- E11 [B] Crest over the name; rule with a diamond under it. None in ours. `chrome.title_banner`'s crest, `w.divider`. Built with (G2R-13 Part 1): Point 20 and point 21, as E2.
- E12 [B] Gold picture frame with corner rivets around the painting. Ours: a double-line tile. Built with (G2R-13 Part 1): Point 29's rim on the picture; the panel frame of point 43.

## Land page, `land_page`

- L1 [B] Arrangement. Painted: the land's painting large (about 40% of the upright phone), then a panel: crest, the land's name, `LAND RULE`, the rule's name between sprigs, the sentence, a rule, three named body tiles. Ours: a thumbnail beside the name, a `LAND RULE` strip, the rule and sentence at the left, then the land's grid. Rebuild: painting, then the panel in the painted order, then the bodies. Built with (G2R-13 Part 1): The land's painting in a framed tile; a panel with point 20's head (seal, the land's name in `head`, rule); `LAND RULE` as a `rules` section head (point 33); the rule's name in `head`; the sentence in `body` Bold, centred; the bodies in picture tiles (point 29), a met body's name under its tile in `small` Bold.
- L2 [C] Bodies. Painted: three bodies, each named. Ours: every body of the land, unmet ones dark and unnamed (the list: "A land page: the bodies of one land"; SM 484). Rebuild keeps all bodies and gives each met body its name under its tile, as painted.
- L3 [R] `- of 176 met` on this view. FX: the save names no count for this moment.
- L4 [B] Size. Painted: land name in gold capitals about 28 pt; `LAND RULE` gold about 20; rule name about 30; sentence bold about 17, centred. Ours: name about 20 white, rule name 18 gold, sentence 14 grey at the left. Built with (G2R-13 Part 1): `head` 24, `section` 16, `body` 16, `small` 14 on the phones (point 7).
- L5 [B] Trim. Crest, sprigs beside the rule's name, rules with a diamond, body tiles in thin gold rims with names. None in ours. Need: the sprig marks (K if the kit has none). Built with (G2R-13 Part 1): Points 20, 29, 33; the sprigs beside the rule's name are the `rules` head's pointed rules until the kit has sprigs (K).

## Lord entry, `lord_entry`

- V1 [B] Arrangement. Painted upright: a name panel (crest, name, land, lore) at the top, then three wide phase cards stacked, each a scene with the lord's pose and a ribbon at its foot (`Phase 1 of 3`, the attack's name). Painted wide: three tall phase cards side by side at the left, the name panel at the right. Ours: a portrait, name, lore, three narrow cut-out tiles, the class plate at the foot; on the sideways phone and iPad the three tiles are cut by the scroll under the portrait. Rebuild to the painted arrangement on each shape. Built with (G2R-13 Part 1): A panel with point 20's head (name in `head`, land in `section`, lore in `body` Medium); three phase cards, each a picture tile (point 29) with a ribbon at its foot: `Phase 1 of 3` in `small` gold over the attack's name in `name`. Stacked on the upright phone, side by side on wide shapes.
- V2 [C] Class plate on a lord. Not painted; ours keeps it (the plan's class keys stand on every entry). Rebuild places it inside the name panel.
- V3 [B] Phase 3. Painted: `Banner Reversal • Last Gate` on one line. Ours: three lines. Rebuild: wide cards on the upright phone hold it in one line. Built with (G2R-13 Part 1): The wide card's ribbon holds it in one line at `name`; point 14's steps do not apply to a name, so if it does not hold it takes `small`.
- V4 [K] Scene behind each pose. STATED in the art index: no phase scene is painted; the poses are cut-outs. Until then the pose stands on the land's painting (as E1).
- V5 [B] Size and trim. Painted: name in gold capitals about 26 pt with crest and rule; ribbon words gold about 15 over white about 18. Ours: name about 20 white; tile words 14. Built with (G2R-13 Part 1): As V1.

## Moments with no reference

- `grid_scrolled`, `land_filter_selected`, `focus_cell`: the UI78 grid carried over on every shape.
- Entries on iPad and computer: the Round 5 upright entry (UI43-3) carried into the entry's column (E5), because M69 keeps the grid beside it.

## After G2R-13 Part 1 (read 10:19 PM MT)

Proposals of mine that depart from the painting and fall (point 2):
- The body as a cut-out on a dark tile (E1); the name at the left with the `Found in` line in gold (E2: the land stands in capitals under the name, the tally small beside it; the keys stay, C).
- The class plate pinned to the foot with two lines in a cell (E2, E10).
- The land page's thumbnail beside the name (L1).
- The lord's three narrow tiles under a portrait (V1).
- Eight columns on the sideways phone (G1).
- Near-black unmet bodies (G9): re-ruled by point 30.

Standing by a ruling or the list, not mine to drop: the entry beside the grid on iPad and computer (M69; OPEN Q8 asks whether it still stands), the slain tally as a dash (FX, M72), all bodies on a land page (the list), the rule's sentence on a land-rule entry (the list), the class words on a lord (the list's keys).

Questions struck, answered by Part 1: header and crest (points 20, 21, 23, 24); sizes (points 7, 13); the voice and the centred lore (points 6, 41); the cell (point 29); unmet bodies (point 30).
Still open: Q1, Q2, Q7, Q8 in `out/codex_armoury/look/OPEN.md`.

## Counts

This screen: R 4, F 0, C 4, K 2, B 23 (total 33). Shell (shared, counted once for the three): R 1, F 1, C 0, K 1, B 9 (total 12).
