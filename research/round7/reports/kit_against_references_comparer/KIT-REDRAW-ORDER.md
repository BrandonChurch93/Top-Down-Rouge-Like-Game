# Order: paint the kit pieces again

Written Nov 30, 2026, 10:36 PM MT; last change 10:43 PM MT (sizes as G2R-13a left them). Author: kit comparer. For the reference chat, sent by the lead. Basis: `COMPARE.md` and `MISSING.md` (this folder), G2R-13 Part 1 points 13 to 33 and 44, and the K lines in `look_diff_collator/DIGEST.md` section 3.

## How to read an entry

- Crop: every crop is in `order_crops/`, cut from the named painting at the painting's own resolution, the piece with a little air. All 92 crops were opened on contact sheets and each shows what its entry says (MEASURED), except where an entry says otherwise.
- Painting names: each starts `Rouge lite Game - ` and ends `.webp`; folder `references/drafts/round-6/clean/` unless the entry says Round 5.
- Blank: every piece is painted with no word, number, icon or picture on it.
- States: today the kit paints two states only for tabs, chips, badges, small buttons, section strips, toggles, nodes and pips (MEASURED in `dk_compose/parts/parts.json`). Pressed, disabled, focus and dimmed are made by code on every piece (STATED there). An entry names each state to paint; a state not named stays with the code.
- Paint size: three times the largest pt figure of the phones and the iPad. That also covers the computer's figure, which is in px (MEASURED by arithmetic on every row quoted here as G2R-13a left it: hero, plate 88 / word 50 on the iPad and 140 / 90 on the computer, 3 x 88 = 264 px against 140; the nearest is `small`, 3 x 48 = 144 px against 72).
- Sizes are given upright phone, sideways phone, iPad (pt), computer (px), from Part 1. The cells are as G2R-13a left them at 10:40 PM (STATED there); no cell is a working number.
- Stretch words: "ends fixed" are the two end caps of a plate; "run" is the plain middle that repeats, so it carries no rivet, blotch or shading change. "Nine-slice": four corners fixed, four sides repeat.
- Numbers such as rim 0.11 are a share of the piece's height. Sizes are pt on a 393 pt wide phone. All measures are MEASURED by me in `COMPARE.md` unless marked.

## Priority 1: card frames, crest, small plates

### 1.1 `card.frame.default` (also serves `panel.parchment.frame`)
- What, where: the parchment card. Level-up choice cards, evolve and fuse cards, parchment panels.
- Fault: DIFFERENT SHAPE. Painted: bright gold bevel about 5 pt with a dark outer line, corners cut with a small notch, parchment (241,197,124). Kit: dark band about 6 pt, square corners, parchment (229,175,105).
- Crop: `card.frame.default.png`, from `Round 6 UI58-3_m1 take 2 - Clean - 852x1846` (Part 1's Level-up model).
- Paint: one state. Nine-slice at 3 px per pt: corners 12 pt (36 px) holding the cut and notch; sides a plain gold bevel; the parchment as its own floor.
- Sizes: card 311.4 x 118.1 pt on the upright phone, 118 to 126 allowed (Part 1 point 28). Other shapes: no row in Part 1 (UNKNOWN); the nine-slice serves any size.
- Asked by: level_up, evolve_fuse_choice, evolution.

### 1.2 `card.frame.dark`
- What, where: the dark card. Store item cards, chest reward cards.
- Fault: DIFFERENT SHAPE. Painted (181 x 121): rusted iron band 4.2 pt (0.03), cut corners with a gold rivet on each, no gold inner line, floor (23,20,16). Kit: band 8.3 to 9 pt, square, gold inner line, no rivets, floor (35,31,27).
- Crop: `card.frame.dark.png`, from `Round 6 UI75-3_m1 - Clean - 852x1846`.
- Paint: one state. Nine-slice at 3 px per pt: corners 10 pt (30 px) with cut and rivet; sides plain, 4 to 5 pt.
- Sizes: no row in Part 1 (UNKNOWN); the nine-slice serves any size.
- Asked by: evolution, evolve_fuse_choice, level_up (the "Card frames" row of the digest).

### 1.3 `card.frame.gold`
- What, where: the chosen card. Store selected card, evolution choice card.
- Fault: DIFFERENT SHAPE and PLAINER. Painted: bevelled amber frame 6.9 pt, cut corners with rivets. Kit: flat lemon band 10.1 pt, square, no bevel, no rivets.
- Crop: `card.frame.gold.png`, from `Round 6 UI75-3_m1 - Clean - 852x1846`.
- Paint: one state, without the outer glow (the glow is by code today, STATED in parts.json). Nine-slice at 3 px per pt: corners 12 pt (36 px); sides plain, 7 pt.
- Sizes: no row in Part 1 (UNKNOWN).
- Asked by: evolution, evolve_fuse_choice, level_up.

### 1.4 `card.frame.evolved`
- What, where: the evolved weapon's card. Evolution reveal, evolved choice.
- Fault: DIFFERENT SHAPE. Painted (254.5 x 344): gold frame about 11 pt, crimson inlay between two gold bevels, a flared gold ornament at each corner reaching outside the box. Kit: flat crimson band about 20 pt, concave corners, no ornament.
- Crop: `card.frame.evolved.png`, from `Round 6 UI59-3_m4 take 2 - Clean - 934x1684`.
- Paint: one state, without the seal and its collar (entry 3.31) and without the picture. Nine-slice at 3 px per pt: corners 30 pt (90 px) with clear margin for the flare; sides gold, crimson, gold, plain.
- Sizes: 254.5 x 344 pt painted on the upright phone; other shapes UNKNOWN.
- Asked by: evolution, evolve_fuse_choice.

### 1.5 `panel.crest` (the sprigs)
- What, where: the two sprigs beside the seal on every panel head and header.
- Fault: DIFFERENT SHAPE. Painted: two slim sprigs, one thin stem each with 7 to 9 separate slender leaves a side, dark bronze-gold, the ground showing between leaves, leaf band about 25 pt high. Kit: dense bunches of broad overlapping bright yellow leaves, about 40 pt high.
- Crop: `panel.crest.png`, from `Round 6 UI69-3_m6_c take 2 - Clean - 794x1741`.
- Paint: one state, sprigs only, no seal, on a clear ground. Fixed, scaled whole; the left sprig alone will do (the right is its mirror).
- Sizes: the crest is as wide as the word (Part 1 point 21). Painted 275 x 68 pt beside a 62.6 pt seal; for the iPad's 80 pt seal paint the pair 1,054 px wide (3 x 275 x 80 / 62.6); the computer's 112 px seal asks 492 px.
- Asked by: 18 screens: campaign_ending, chest, controller_lost, credits, evolution, hud, kit_swatch, land_view, level_up, main_menu, mount_won, pause, refund_confirm, revive_prompt, settings, title, victory, defeat.

### 1.6 `seal` and its star (`icon.emblem`, not in the kit)
- What, where: the red wax seal on heads, headers and the title plate.
- Fault: PLAINER, and the star is missing. Painted: raised outer rim and an inner ring, (124,21,16), colour spread 18.1, an eight-point star pressed in. Kit: one rim, (136,11,9), spread 7.3, blank (`icon.emblem` is not in parts.json: STATED by the digest, MEASURED by my key search).
- Crop: `seal.png`, from `Round 6 UI69-3_m6_c take 2 - Clean - 794x1741`.
- Paint: two pieces, both fixed: the seal blank with the inner ring; the eight-point star alone.
- Sizes: on a head 57, 43, 80, 112, and 51 on a plate of its own on the upright phone; on a small head 41, 42, 56, 78; in the header 30 above the word on the upright phone, and 42, 62, 100 at the word's left on the others. Paint 240 px (3 x 80).
- Asked by: the 18 screens of 1.5.

### 1.7 `tab` (selected, unselected)
- What, where: the tab row of the Codex, Store and Pause.
- Fault: DIFFERENT SHAPE. Painted selected: gold bevel rim, a rivet at each end, hammered amber face; kit: steel rim, no rivets, flat face (232,156,6), spread 4.6. Painted unselected: iron rim with rivets, no gold line. Rim about 0.11 painted, 0.15 to 0.16 kit.
- Crop: `tab.png` (ARMOURY unselected, BESTIARY selected), from `Round 6 UI78-3_m1 take 2 - Clean - 852x1846` (Part 1's Codex model).
- Paint: two states, selected and unselected. Ends fixed, each 0.35 of the height with cut and rivet; run even.
- Sizes: 52, 52, 64, 75 high. Paint 192 px high.
- Asked by: codex_achievements, codex_armoury, codex_bestiary, pause.

### 1.8 `chip` (selected, unselected)
- What, where: the filter chips under the Codex tabs; sub-tabs.
- Fault: DIFFERENT SHAPE. Painted selected: gold rim, end rivets, deep amber face; kit: steel rim, pale flat face (226,151,37). Painted unselected: silver double rim, end rivets, no gold line, face (50,42,35); kit: steel with gold line, (33,29,27). (Faces measured on `UI77-1_m1`.)
- Crop: `chip.png` (All lands selected, Borderland Keep unselected), from `Round 6 UI78-3_m1 take 2 - Clean - 852x1846`.
- Paint: two states. Ends fixed, each 0.5 of the height; run even.
- Sizes: 40, 40, 52, 52 high. Paint 156 px high.
- Asked by: codex_achievements, codex_armoury, codex_bestiary, pause.

### 1.9 `badge` (iron, gold)
- What, where: the kind tag on a card (Weapon, Mutation, Evolution).
- Fault: DIFFERENT SHAPE. Painted "Weapon" (63 x 18): dark face (19,14,9), gold bevel rim 0.10, cut ends, a rivet at each end. Painted "Evolution": gold face and rim, end rivets, about 108 x 23 pt (MEASURED on the crop, within 2 pt; COMPARE.md's 79 x 32 came from a wrong box). Kit iron: steel rim with gold line 0.15, no rivets. Kit gold: steel rim 0.21, no rivets, flat face.
- Crops, two, for the two states of one piece (no painting shows both): `badge.png` (iron: Weapon, Mutation), from `Round 6 UI58-3_m1 take 2 - Clean - 852x1846`; `badge.gold.png` (Evolution), from `Round 6 UI84-3_m2 - Clean - 852x1846`.
- Paint: two states, iron and gold. Ends fixed, each 0.6 of the height; run plain.
- Sizes: painted 18 and 23 pt high; no row in Part 1 (UNKNOWN). Paint 72 px high.
- Asked by: level_up.

### 1.10 `pill.dark` (the gold-rimmed pill)
- What, where: a count or a figure on a dark ground: the Level-up counter, HUD gold and kills plates, World map count.
- Fault: DIFFERENT SHAPE. Painted "1 of 3" (68.7 x 23.5): gold bevel rim 0.12, cut ends, a rivet at each end. Kit: a round-ended stadium, gold line 0.08, no rivets. No painted pill has round ends.
- Crop: `pill.dark.png`, from `Round 6 UI58-3_m1 take 2 - Clean - 852x1846`.
- Paint: one state. Ends fixed, each 0.6 of the height; run plain.
- Sizes: 24 pt high on the Level up (Part 1 point 22); other shapes UNKNOWN. Paint 90 px high (3 x 30, the tallest painted pill I measured).
- Asked by: hud, world_map.

### 1.11 `pill.pale` (new)
- What, where: the material word on a parchment card ("Steel").
- Fault: missing. Painted (57 x 18): pale steel face (188,179,163), silver bevel, cut ends. The kit has no pale plate; `badge.iron` is dark-faced.
- Crop: `pill.pale.png`, from `Round 6 UI58-3_m1 take 2 - Clean - 852x1846`.
- Paint: one state. Ends fixed, each 0.6 of the height; run plain.
- Sizes: 18 pt painted; no row in Part 1 (UNKNOWN). Paint 54 px high (3 x 18).
- Asked by: none (MISSING.md 9).

### 1.12 `plate.row` (normal, selected)
- What, where: a list row: Codex achievements, Settings, Upgrades, Pause, import summary.
- Fault: DIFFERENT SHAPE. Painted (384 x 65): one gold line 1.5 pt (0.02), notched corners, a 4 pt gold rivet in each corner. Selected: gold rim 3.8 pt (0.05). Kit: steel band with gold line 4.6 pt (0.07), square, no rivets, no selected state.
- Crop: `plate.row.png` (upper row selected, lower normal), from `Round 6 UI79-3_m1 take 2 - Clean - 934x1684`.
- Paint: two states, normal and selected (the glow stays with the code). Nine-slice at 3 px per pt: corners 10 pt (30 px) with notch and rivet; sides plain.
- Sizes: no row height in Part 1's tables (UNKNOWN); painted 62 to 69 pt.
- Asked by: import_save, pause, save_notices, upgrades.

### 1.13 `well.art` (the picture tile)
- What, where: the frame round a picture: Codex cells, Store, Stable, Loadout, Outfitter grids, the card's picture, the rider portrait.
- Fault: DIFFERENT SHAPE. Painted: one thin rim about 2 pt (0.03 to 0.05), corners slightly cut, face (29,26,20). Kit: grey steel 3.7 pt (0.05), square, a fixed size.
- Crop: `well.art.png` (top row: normal, selected, normal; bottom right: locked), from `Round 6 UI78-3_m1 take 2 - Clean - 852x1846` (Part 1's Codex model). The card's tile, gold with 5 pt corner rivets, shows in `card.frame.default.png`.
- Paint: normal; selected (gold rim; glow by code); focus (a ring; no painting shows one: UNKNOWN); locked takes the normal rim plus the padlock (icon table). Nine-slice at 3 px per pt: corners 8 pt (24 px); sides plain.
- Sizes: Codex cell about 110 pt (Part 1 point 29); card tile 64.6 x 62.7 (point 28). Other shapes UNKNOWN.
- Asked by: codex_armoury, codex_bestiary (chosen ring), pause (thin rim).

### 1.14 `slot`
- What, where: the build strip's slots on the Level up, HUD and Pause.
- Fault: DIFFERENT SHAPE. Painted (47 pt): bright silver bevel, cut corners, rim 0.10 (4.6 pt). Kit: dull bronze line, square, rim 0.06 (2.8 pt), a fixed square.
- Crop: `slot.png` (two filled, one empty), from `Round 6 UI58-3_m1 take 2 - Clean - 852x1846`.
- Paint: one state, empty. Nine-slice at 3 px per pt: corners 8 pt (24 px); sides plain. (`frame.ready` is SAME and is not ordered.)
- Sizes: one row of twelve on the two phones at about 24 to 30; iPad 50; computer 72. The nine-slice serves all.
- Asked by: hud.

## Priority 2: buttons, header, wallet, title plate, divider, pips, section pill

### 2.1 `button.gold`
- What, where: `hero` and `main` buttons on every screen.
- Fault: PLAINER, in the face. Rim 0.14 in both. Painted face spread 10.0 to 15.7, (236,138,5) to (249,158,5), lighter at the top, darker toward the ends, cream bevel; kit spread 1.8 to 2.5, one yellower colour (243,170,16).
- Crop: `button.gold.png` (BUY), from `Round 6 UI80-3_m2 take 2 - Clean - 852x1846` (Part 1's prompt model). The hero's model is RIDE, `Round 6 UI67-3_m1_c - Clean - 794x1722` at (31.7, 674.6) to (362.3, 761.7) pt.
- Paint: one state. Ends fixed, each 0.75 of the height (chamfer, rivets, end darkening); run even, the same tone at both edges. Rivets as painted: about 9 pt across, the centre about 14 pt in from the plate's outer edge, one in each corner (MEASURED on the crop's pixels, within 2 pt).
- Sizes: hero 64, 56, 88, 140; the Title's hero 86, 64, 100, 162 (iPad and computer laid, no painting); main 56, 52, 80, 102. Paint 300 px high.
- Asked by: 20 screens: buy_confirm, campaign_ending, chest, controller_lost, credits, end_run_confirm, evolution, import_save, kit_swatch, land_view, leave_prompt, loadout, mount_won, outfitter, pause, restart_confirm, revive_prompt, store, victory, defeat.

### 2.2 `button.iron`
- What, where: `second` buttons (CANCEL, BACK, ABANDON RUN).
- Fault: PLAINER, slight. Painted face (40,39,36) to (59,53,47), spread 2.3 to 8.0; kit (62,62,61), spread 2.1 to 2.5. Rivets as 2.1.
- Crop: `button.iron.png` (CANCEL), from `Round 6 UI80-3_m2 take 2 - Clean - 852x1846`.
- Paint: one state. Ends fixed, each 0.5 of the height, with the small rivets of 2.1; run an even cracked-stone texture.
- Sizes: 52, 52, 68, 90. Paint 204 px high.
- Asked by: buy_confirm, delete_save, end_run_confirm, leave_prompt, pause, restart_confirm.

### 2.3 `button.small.gold` (the tools' gold face)
- What, where: Reroll, Hold and Banish while a charge is left; EQUIP and other `small` gold buttons.
- Fault: PLAINER. Painted: gold bevel rim 0.10 to 0.14 with a dark inner line, face (213,121,15) to (227,137,5), spread 15.1. Kit: steel rim 0.12 to 0.14, face (239,156,34), spread 5.1; a join line shows a third of the way along.
- Crop: `button.small.gold.png` (Reroll), from `Round 6 UI58-3_m1 take 2 - Clean - 852x1846`.
- Paint: one state. Ends fixed, each 0.4 of the height; run even.
- Sizes: tool 52, 52, 64, 76; small 40, 40, 48, 72. Paint 192 px high.
- Asked by: Part 1 (tools are gold while a charge is left); no K line.

### 2.4 `button.second2` (new)
- What, where: a tall iron button with a word and a helper line: LEVEL SELECT on the Main menu, "Export save code" in Settings.
- Fault: missing. Painted (350 x 74): rim 5.5 pt, corners cut 12 pt, rivet 9 pt. `button.iron` stretched to this height has a rim of 10 pt against 5.
- Crop: `button.second2.png`, from `Round 6 UI68-3_m1_c take 4 - Clean - 794x1722`.
- Paint: one state. Nine-slice at 3 px per pt: corners 14 pt (42 px) holding the cut; sides plain; the rivet as its own small piece.
- Sizes: 72, 60, 84, 118 high.
- Asked by: Part 1 point 13 (no K line).

### 2.5 `button.dock` (new)
- What, where: STORE, STABLE, CODEX at the foot of the Main menu: iron, the icon at the left.
- Fault: missing. Painted: about 124 x 56 pt each (read on a grid, within 4 pt), iron plate, cut ends, silver-bronze rim. The kit has no dock piece.
- Crop: `button.dock.png` (all three, with the NEW tag of 3.28), from `Round 6 UI68-3_m1_c take 4 - Clean - 794x1722`.
- Paint: one state, without icon or tag. Ends fixed, each 0.5 of the height; run plain.
- Sizes: 56, 52, 80, 96. Paint 240 px high.
- Asked by: Part 1 point 13; main_menu asks its icons (icon table).

### 2.6 `button.warn`
- What, where: the warning action (DELETE SAVE).
- Fault: colour. Painted (171 x 50.5): bright mottled orange (225,100,7), spread 26.6, bronze rim 0.08, no rivets. Kit: the iron button tinted dark maroon #5D2B28, end rivets.
- Crop: `button.warn.png`, from `Round 6 UI69-3_m5_c take 2 - Clean - 794x1741`.
- Paint: one state, its own piece, as painted: orange face, bronze rim, no rivets. Ends fixed, each 0.5 of the height; run even.
- Sizes: 52, 52, 68, 90. Paint 204 px high.
- Asked by: delete_save.

### 2.7 `button.tool.spent` (new)
- What, where: a tool with no charge left on the Level up (Part 1: a dashed dark plate).
- Fault: missing. Painted: a dashed pale outline with rounded corners on a dark see-through face, grey word and icon. The kit dims the gold plate by code.
- Crop: `button.tool.spent.png` (Reroll and Hold, both spent), from `Round 6 UI58-3_m4 - Clean - 852x1846`. `UI58-3_m2 take 2` paints the same state as a solid dark plate with a pale rim: the dashed one is taken because Part 1 names it.
- Paint: one state. Ends fixed, each 0.4 of the height; the run holds a whole number of dashes so it repeats without a broken dash.
- Sizes: 52, 52, 64, 76. Paint 192 px high.
- Asked by: Part 1 (no K line).

### 2.8 `header.bar`
- What, where: the header plate of the Store, Land view, Codex, Stable, Upgrades.
- Fault: PLAINER. Painted (374 x 72): rusted steel bevel 0.06, a gold ball rivet in each corner (7 pt, 0.10), corners cut about 9 pt, face (40,33,25). Kit: steel band with a gold line along the bottom only, square, no rivets.
- Crop: `header.bar.png`, from `Round 6 UI75-3_m1 - Clean - 852x1846` (Part 1's header model, with `UI71-3_m1`).
- Paint: one state, without arrow box, title, seal, rule or wallet. Ends fixed, each 0.25 of the height with two rivets; run plain.
- Sizes: 72, 52, 96, 128 high. Paint 288 px high.
- Asked by: Part 1 point 23 (no K line).

### 2.9 `plate.wallet` (new)
- What, where: the wallet at the header's right end: coin stack and figure.
- Fault: missing. Painted (101 x 34): rusted iron rectangle, a rivet in each corner. `pill.dark` stands for it today.
- Crop: `plate.wallet.png`, from `Round 6 UI75-3_m1 - Clean - 852x1846`.
- Paint: one state, without coin or figure. Ends fixed, each 0.5 of the height; run plain.
- Sizes: 34, 34, 52, 78 high. Paint 156 px high.
- Asked by: Part 1 point 23.

### 2.10 `header.plate` (the title plate)
- What, where: the plate under a panel's title (CHOOSE ONE CHANGE, EVOLUTION READY, TREASURE).
- Fault: DIFFERENT SHAPE. Painted: square outline, a stepped iron bracket with a rivet at each corner, a gold inner line stepping round the bracket, rim 0.10 to 0.12, face (35,26,17). Kit: chamfered octagon, two rivets on the face at each end, clean steel, rim 0.15 and 0.12.
- Crop: `header.plate.png` (with seal and sprigs above, which are 1.5 and 1.6), from `Round 6 UI84-3_m2 - Clean - 852x1846`.
- Paint: one state, plate only. Ends fixed, each 0.5 of the height holding the bracket; run plain, no rust blotch.
- Sizes: 80, 64, 104, 140 high; up to 340, 305, 500, 800 wide (the upright and sideways widths are Part 1's as first written). Paint 312 px high.
- Asked by: Part 1 point 21 (no K line).

### 2.11 `divider`
- What, where: the rule under a head, with its centre mark; the header's hairline with a diamond.
- Fault: DIFFERENT SHAPE. Painted (269 x 23): two blades 3 pt thick tapering to points, a 20 pt four-point star in the middle, gaps beside it; under LEVEL UP the same at 203 x 10. Kit at 203 wide: a 4 pt bar and a 31 pt lozenge, 31 pt high.
- Crop: `divider.png`, from `Round 6 UI69-3_m2_c take 2 - Clean - 794x1741`. Not Part 1's `UI58-3_m1`: the design is the same, and here it is 23 pt high against 10 and stands clear of words.
- Paint: one state, in two pieces: the whole divider, fixed and scaled whole (the taper runs the full length); the centre star alone, fixed, for a long hairline drawn by code.
- Sizes: about 200 pt wide on the Level up (Part 1 point 22); other shapes UNKNOWN. Paint 807 x 69 px.
- Asked by: land_view (long hairline), boss_warning (tapered rules beside the kind word), teach_captions (a diamond alone).

### 2.12 `pips.diamond` (filled, empty)
- What, where: rank pips on cards, slots and rows.
- Fault: PLAINER. Painted filled (13.3 pt): a faceted gold gem, four facets, dark outline. Painted empty: a dark faceted gem. Kit filled: flat grainy gold, no outline. Kit empty: grey face with a gold outline.
- Crop: `pips.diamond.png` (three filled, one empty), from `Round 6 UI58-3_m1 take 2 - Clean - 852x1846`.
- Paint: two states, filled and empty. Fixed.
- Sizes: 14, 14, 21, 30 at a pitch of 19, 19, 28, 40. Paint 63 px.
- Asked by: Part 1 point 31. hud and pause asked for stars; Part 1 rules diamonds, so stars are not ordered.

### 2.13 `section.pill` (new)
- What, where: a section head on the top rail of its box: `Found weapons` (Store), `Evolved Forms` (Codex), `Weapons` (Resume panel), `Damage by weapon` (results).
- Fault: missing. Painted: about 161 x 23 pt (read on a grid, within 4 pt), dark iron pill, bronze-gold rim, cut ends, a rivet at each end. `section.strip.iron` has no painted match (UNKNOWN in COMPARE.md).
- Crop: `section.pill.png`, from `Round 6 UI75-3_m1 - Clean - 852x1846`.
- Paint: one state. Ends fixed, each 0.6 of the height with the rivet; run plain.
- Sizes: 24, 22, 40, 47 high (its word on the computer 32). Paint 120 px high.
- Asked by: Part 1 point 33.

## Priority 3: the rest of COMPARE.md and MISSING.md

Each row: one state, blank, unless the Paint cell names more. `R6` stands for `Round 6`, `- Clean -` is left in.

| No. | Piece, and where it is used | Fault, with the measure | Crop, painting | Paint: states, stretch, size | Asked by |
|---|---|---|---|---|---|
| 3.1 | `button.danger`: CONFIRM, final actions | PLAINER. Painted: smooth gold rim 0.15, deep crimson (112,9,6), spread 6.6. Kit: iron tinted vermilion (204,44,22), spread 3.6 | `button.danger.png`, `R6 UI80-3_m1 - Clean - 794x1722` | Own piece, ends and rivets as 2.2. 52, 52, 68, 90; 204 px high | none (COMPARE.md) |
| 3.2 | `button.iconbox`: Back box, gear, pause box | PLAINER. Painted: rim 0.15 with four corner rivets (Store), or bronze-gold bevel 0.11 (HUD). Kit: steel rim 0.07 to 0.08, no rivets, fixed square | `button.iconbox.png`, `R6 UI75-3_m1 - Clean - 852x1846` | Nine-slice, corners 12 pt (36 px), so a 55 x 45 box can be made. Back box 48, 48, 56, 76; the gear's box 64 on the iPad | hud (pause box) |
| 3.3 | `button.disabled` (new): a button that cannot be pressed | Missing. Painted: face (26,24,21) against (37,33,28) enabled, grey word, steel rim | `button.disabled.png`, `R6 UI69-3_m3_c take 2 - Clean - 794x1741` | Ends as 2.2. 204 px high | import_save |
| 3.4 | `button.small.iron`: small buttons in a row or a notice | Rim SAME (0.10 in both). The writer asks rivets and a bright rim (STATED); the crop shows a bright steel rim and no rivet (MEASURED on the tablet picture, not true pt) | `button.small.iron.png`, `R6 UI69-2_m6 take 2 - Clean - 1448x1086` | Ends 0.4 of the height. 40, 40, 48, 72; 144 px high. Low need | save_notices |
| 3.5 | `plate.pointed`: boss name, phase and Guarded tags, HUD level plate, lesson captions | PLAINER. Painted (121 x 21.5): bronze-gold bevel about 3 pt (0.14), a rivet at each point. Kit: line about 1.5 pt (0.07), no rivets | `plate.pointed.png`, `R6 UI56-1 take 2 - Clean - 852x1846` | Ends 1.0 of the height; run plain. 65 px high (3 x 21.5); four shapes UNKNOWN | boss_bar, found_banner, hud, land_rules, teach_captions |
| 3.6 | `section.strip.gold`: the one strongest head (GOLD on Victory) | PLAINER. Painted (285.5 x 36): gold bevel rim 0.14, face (238,143,5), spread 14.2, rivet 9 pt. Kit: steel rim, (247,171,7), spread 1.8, rivet 6 pt | `section.strip.gold.png`, `R6 UI62-1 - Clean - 852x1846` | Ends 1.0 of the height; run even. 108 px high | none |
| 3.7 | `panel.gold` (new): the RESUME card | Missing. Painted (350 x 239): hammered gold face, gold bevel, corner rivets. `button.gold` at this height has a 33 pt rim | `panel.gold.png`, `R6 UI68-3_m1_c take 4 - Clean - 794x1722` | Nine-slice, corners 15 pt (45 px); without well, words, icons | none (MISSING.md 27) |
| 3.8 | `toggle.track` (on, off), `knob.round` | PLAINER; proportion. Painted on (91 x 39, 2.33 to 1): gold capsule, gold bevel rim; knob a glossy ball 37 pt. Kit: 78 x 39, steel rim; knob a flat disc. Off is not painted anywhere I found (UNKNOWN) | `toggle.track.png`, `R6 UI69-4_m6 take 2 - Clean - 1846x852` | On and off tracks 273 x 117 px, knob 111 px, all fixed | none |
| 3.9 | `slider.track` (new) | Missing. Painted: a thin gold bar with a darker outline, about a quarter of the knob's height (tablet picture, not true pt) | `slider.track.png`, `R6 UI69-2_m6 take 2 - Clean - 1448x1086` | Rounded ends fixed; run plain | none |
| 3.10 | `node.current`: the level the player stands on | Colour. Painted: a red wax seal with a ray glow, no tick. Kit: a gold seal (192,114,12) | `node.current.png`, `R6 UI71-3_m1_c take 2 - Clean - 794x1741` (take STATED by the Land view writer) | Fixed, seal only; glow by code. 183 px (3 x 61) | land_view |
| 3.11 | `node.lord` (new): the lord's flag on seal 10 | Missing; a crown badge stands | `node.lord.png`, `R6 UI71-3_m4_c take 2 - Clean - 794x1741` (take STATED) | The flag alone, fixed, about 90 px | land_view |
| 3.12 | `path.dash.travelled` | Colour. Painted: cream-white rounded dashes about 9 x 3.5 pt, soft dark outline. Kit: orange-gold pill 12 x 5.4. `ahead` UNKNOWN | `path.dash.png`, same painting as 3.10 | One dash, fixed, 27 x 11 px | none |
| 3.13 | `banner.red` (the hanging banner; `ribbon.red` today) | DIFFERENT SHAPE. Painted (238 x 66): cloth hanging from a gold spear pole, gold trim, lower edge cut to a point, a 12-point star. Kit: a lying swallow-tail ribbon | `banner.red.png`, `R6 UI62-1 - Clean - 852x1846` | Fixed, 714 x 198 px, without the star's word | none (MISSING.md 1) |
| 3.14 | `banner.danger`: the boss warning | DIFFERENT SHAPE. Painted (216 x 51): crimson (86,4,2), rusted iron frame with gold inner bevel 8 to 11 pt, cut corners, corner rivets. Kit: a swallow-tail ribbon, gold hairline 0.06 | `banner.danger.png`, `R6 UI64-1_m3 take 2 - Clean - 852x1846` | Ends 0.5 of the height; run plain. 153 px high | none |
| 3.15 | `ribbon.caption`: caption under the field, chest name ribbon | DIFFERENT SHAPE. Painted (303 x 46): bronze-gold bevel 2 to 3 pt, cut ends, a rivet at each end. Kit: steel band 9 to 11 pt; at 22 pt high its face is a 3 pt slit | `ribbon.caption.png`, `Round 5 UI53-3_m3 take 2 - Clean - 852x1846` (folder `round-5/clean/`) | Ends 0.5 of the height; run plain; dark see-through face. 138 px high | none |
| 3.16 | `bar.hint` (new): the foot hint line | Missing. Painted (366 x 26): thin gold line 1.4 pt, cut corners, a rivet at each end | `bar.hint.png`, `R6 UI85-3_m1_c take 2 - Clean - 794x1722` | Ends 0.5 of the height; run plain. 78 px high | none (MISSING.md 36) |
| 3.17 | `scroll.thumb`, `scroll.track` | DIFFERENT SHAPE. Painted thumb (12 x 27): a faceted gold capsule with pointed ends. Kit: a flat orange rectangle. Track: two hairlines 5 pt apart; kit a 14 pt grey box | `scroll.png`, same painting as 3.10 | Thumb: pointed ends fixed, run plain, 36 px wide. Track by code | none |
| 3.18 | `plaque.land` and its count plate | PLAINER. Painted (147 x 21): gold bevel 0.13, a rivet at each end, face (44,39,30); the count a small gold-rimmed plate joined to the lower rim. Kit: thin rim 0.11, no rivets | `plaque.land.png`, `R6 UI81-3_m2_c - Clean - 852x1846` | Plaque: ends 1.0 of the height, run plain, 63 px high. Count plate: as 1.10 | world_map |
| 3.19 | `field.text` | DIFFERENT SHAPE, small. Painted (323 x 52): steel bevel 0.10 to 0.12, corners cut about 7 pt, face (37,35,33). Kit: square, face (13,11,9) | `field.text.png`, `R6 UI69-3_m3_c take 2 - Clean - 794x1741` | Nine-slice, corners 8 pt (24 px) | none |
| 3.20 | `ring.medallion`: Store preview | DIFFERENT SHAPE. Painted (147 x 125): thin double ring about 3.5 pt, 104 pt across, four diamond studs, leaf ornaments at the sides. Kit: a plain ring about 7 pt, tilted | `ring.medallion.png`, `R6 UI75-3_m1 - Clean - 852x1846` | Fixed, 441 x 375 px, empty inside | store |
| 3.21 | `bar.xp.track` | PLAINER. Painted (380 x 14.5): bronze-gold bevel, pointed ends with a small finial. Kit: grey hairline, no finial | `bar.xp.track.png`, `R6 UI56-1 take 2 - Clean - 852x1846` | Ends 1.0 of the height; run plain. 44 px high; without the fill | hud, kit_swatch |
| 3.22 | `bar.boss.track` | DIFFERENT SHAPE. Painted (226 x 18.5): pointed ends with a rivet. Kit: blunt cut ends | `bar.boss.track.png`, same painting as 3.21 | As 3.21, 56 px high | boss_bar, hud |
| 3.23 | `bar.groove.track`: progress in a row | DIFFERENT SHAPE. Painted (145 x 10): pointed left end, gold-bronze. Kit: rounded ends, grey | `bar.groove.track.png`, `R6 UI79-3_m1 take 2 - Clean - 934x1684` | As 3.21, 30 px high | none |
| 3.24 | `bar.escape.track`: the escape timer | Not compared before (UNKNOWN in COMPARE.md); the crop shows a gold-rimmed track with pointed ends (MEASURED by eye) | `bar.escape.track.png` (with the gate icon), `R6 UI57-3_m4 - Clean - 852x1846` | As 3.21 | boss_bar |
| 3.25 | `bar.boss.dread` | DIFFERENT SHAPE (STATED by the writer; seen on the crop): painted, a heavy frame with studs along both rails and star corner brackets round name and bar. Kit: a thin band round the bar only | `bar.boss.dread.png`, `R6 UI57-3_m3 - Clean - 852x1846` | Nine-slice; corner about 12 pt read by eye (UNKNOWN to 3 pt) | boss_bar |
| 3.26 | `bar.boss.twin` | DIFFERENT SHAPE (STATED; seen): painted, a gold diamond on the top rim and one on the bottom, joined by a pin. Kit: one large diamond in the bar | `bar.boss.twin.png` (with the "One health for both" plate, a use of 3.5), `R6 UI57-3_m7 - Clean - 852x1846` | Fixed, the pin and two diamonds | boss_bar |
| 3.27 | `bar.bestlord` (new): best lord fight | Missing: painted with pointed iron ends and diamond markers at the thirds (STATED; seen) | `bar.bestlord.png`, same painting as 3.11 | Ends fixed, run plain; the diamond marker its own piece | land_view |
| 3.28 | `tag.new` (new): NEW on STORE | Missing. Painted (59 x 29): gold face, notched ends | `tag.new.png`, `R6 UI68-3_m1_c take 4 - Clean - 794x1722` | Ends 0.5 of the height; 87 px high | none (MISSING.md 13) |
| 3.29 | `tag.ready` (new): READY over a slot | Missing. Painted (20 x 9): dark, gold rim. The crop is 43 x 20 px: too small to paint from alone | `tag.ready.png`, `R6 UI83-1_m2 - Clean - 852x1846` | 27 px high | none |
| 3.30 | `marker.chest` (new): chest marker at the HUD's edge | Missing. Painted (43 x 30): a gold-rimmed pointed plate holding a chest | `marker.chest.png`, same painting as 3.29 | Fixed, 90 px high, without the chest | hud |
| 3.31 | `seal.collar` (new): the gold collar under the seal on the evolved card | Missing. Painted (72 x 46) | `seal.collar.png`, `R6 UI59-3_m4 take 2 - Clean - 934x1684` | Fixed, 216 x 138 px, without the seal | evolution |
| 3.32 | `plinth` (new): round stone base with a gold rim | Missing; a placeholder shows | `plinth.png`, `R6 UI73-3_m1 take 2 - Clean - 934x1684`. NOT CLEAN: the horse's hooves stand on it | Fixed, about 570 px wide (3 x 190, read on a grid) | loadout, outfitter, store, land_view (the knight's base) |
| 3.33 | `panel.parchment.ornament` (new): corner flourishes on the parchment | Missing (STATED by the writer; seen on the crop) | `panel.parchment.ornament.png`, `R6 UI72-3_m1 take 2 - Clean - 852x1846` (name STATED by the Upgrades writer; file read from git) | One corner, fixed, about 72 px; the others are its mirrors | upgrades |
| 3.34 | `medallion.element` (new): gold-rimmed disc for an element mark, and the round pips beside it (`pips.dot`) | Missing; lettered discs stand. Round pips: no upright painting (UNKNOWN in COMPARE.md) | `medallion.element.png`, `R6 UI76-4_m1 take 2 - Clean - 1846x852` (sideways phone) | Disc fixed, about 120 px; dot pips filled and empty, 63 px | stable |
| 3.35 | `mark.chevron` (new): the escaping chevrons | Missing | `mark.chevron.png`, `R6 UI57-3_m6 - Clean - 852x1846` | One double chevron, fixed, about 60 px | boss_bar |

### Icons (one painting each, fixed, on a clear ground)

Paint each at three times the size given. Sizes marked "about" were read by eye.

| Icon | Painted size (pt) | Crop | Painting | Asked by |
|---|---|---|---|---|
| Padlock | 60 x 78 here; 18 x 21 on a tile | `icon.padlock.png` | `R6 UI80-3_m4 take 2 - Clean - 852x1847` | land_view, world_map |
| Padlock in a laurel | about 70 x 40 | `icon.laurel_padlock.png` | `R6 UI79-4_m1 take 2 - Clean - 1846x852` | codex_achievements, codex_bestiary |
| Tick | 26 x 22 | `icon.tick.png` | `R6 UI71-3_m1_c take 2 - Clean - 794x1741` | land_view, world_map |
| Coin stack | about 24 x 14 | `icon.coin_stack.png` | `R6 UI62-1 - Clean - 852x1846` | land_view, world_map, main_menu |
| Hourglass | 30 x 38 | `icon.hourglass.png` | `R6 UI62-1 - Clean - 852x1846` | defeat, victory |
| Skull, large | 33 x 38 | `icon.skull.large.png` | same | defeat, victory |
| Level star, four points | 34 x 34 | `icon.level_star.png` | same | defeat, victory |
| Ten stat icons (sword, heart, shield and the rest) | about 12 each (computer picture) | `icon.stat.png` | `Round 5 UI37-1_m1 - Clean - 1672x941` (name STATED by the Upgrades writer; folder `round-5/clean/`) | pause, upgrades |
| Three single-purchase icons (winged heart, card, chest) | about 16 each | `icon.single.png` | same | upgrades |
| Reroll, Hold, Banish, Skip | 23 x 26, 22 x 25, 24 x 26, 25 x 22 | `icon.reroll.png`, `icon.hold.png`, `icon.banish.png`, `icon.skip.png` | `R6 UI85-3_m1_c take 2 - Clean - 794x1722` | level_up; chest, evolution (Skip in gold) |
| Horse head, black; gold | 24 x 21; 41 x 48 | `icon.horse.black.png`, `icon.horse.gold.png` | `R6 UI58-3_m1 take 2`; `R6 UI68-3_m1_c take 4` | level_up, main_menu |
| Horseshoe | 18 x 17 | `icon.horseshoe.png` | `R6 UI58-3_m1 take 2 - Clean - 852x1846` | level_up |
| Open book | 47 x 44 | `icon.book.png` | `R6 UI68-3_m1_c take 4 - Clean - 794x1722` | main_menu |
| Castle, crossed swords | about 15 each (computer picture) | `icon.menu.png` | `R6 UI68-1_m2 take 2 - Clean - 1672x941` | main_menu |
| Gear | about 36 in a 65 pt box | `icon.gear.png` | `R6 UI68-3_m1_c take 4 - Clean - 794x1722` | none (kit's is not compared) |
| Pause bars | in a 56 pt box | `icon.pause.png` | `R6 UI56-1 take 2 - Clean - 852x1846` | hud |
| Back arrow | about 36 x 24 | `icon.back.png` (also in `button.iconbox.png`) | `R6 UI76-4_m1 take 2 - Clean - 1846x852` | credits, stable |
| Turn arrow | about 30 | `icon.turn.png` | `R6 UI74-3_m1 take 2 - Clean - 902x1744` | store |
| Stepper arrow head | 20 x 24 | `icon.stepper.png` | `R6 UI69-4_m6 take 2 - Clean - 1846x852` | settings |
| Warning triangle | 33 x 31 | `icon.warning.png` | `R6 UI69-3_m2_c take 2 - Clean - 794x1741` | settings |
| Controller struck by a bolt | about 105 x 55 | `icon.controller_lost.png` | `R6 UI65-3_m3 - Clean - 852x1846` | controller_lost |
| Wing | about 30 x 24 | `icon.wing.png` | `R6 UI84-3_m1 - Clean - 852x1846` | evolve_fuse_choice (the writer asks whether it may be dropped) |
| Gate (portcullis) in its tile | about 22 | in `bar.escape.track.png` | `R6 UI57-3_m4 - Clean - 852x1846` | boss_bar |
| Six settings tile pictures (bell, painting, flag, controller, book, letter) | tablet picture, not true pt | `icon.settings_tile.png` | `R6 UI69-2_m6 take 2 - Clean - 1448x1086` | settings |
| Six element marks | sideways phone | in `medallion.element.png` (two of six) | `R6 UI76-4_m1 take 2 - Clean - 1846x852` | stable |
| Nine achievement emblems in a gold ring | about 56 (STATED by the writer) | `icon.achievement.png` (five of nine) | `R6 UI79-4_m1 take 2 - Clean - 1846x852` | codex_achievements |
| Tower and flame badges on a level's seal | about 24 | `icon.land_badge.png` | `R6 UI71-3_m3_c take 2 - Clean - 794x1741` (take STATED) | land_view |

### Pieces with no clean crop

- `plinth` (3.32): hooves on it.
- Full-screen frame, iron with gold corner rivets (campaign_ending): the UI46 paintings are on this machine only as small review crops (MEASURED by my search). No crop.
- Scrollwork flourish rules (credits): the same; no crop.
- Crown icon (land_view, world_map) and the cream "New" ribbon on a card (level_up): not found or not cut in the time (UNKNOWN).
- Lesson input icons, the ring and knob, key caps, stick (teach_captions, remap_keys): no painting shows one (STATED by both writers; none found by me).
- Focus ring of the picture tile (1.13); `toggle.track` off (3.8); `node.open`; `path.dash.ahead`: not painted anywhere I found (UNKNOWN).
- `button.small.iron`, `slider.track`, settings tile pictures, element marks, stat icons, castle and swords: crops are from the tablet, sideways or computer pictures; no upright painting has them (MEASURED).

## Not ordered, and why

- `panel.frame`: SAME shape and material; the slice goes from 25 to about 29 pt (Part 1 point 43), no painting. Six screens asked for a thicker rim: banish_confirm, defeat, delete_save, import_save, revive_prompt, victory.
- `plate.stat`, `stepper.plate`, `bar.health.track`, `node.cleared`, `node.locked`, `node.badge`, `frame.ready`, star pips, `icon.coin`, `icon.boss_skull`: SAME in COMPARE.md.
- `tooltip`: the kit is the heavier; a lower slice cures it, no painting.
- Cancel as a plain thin outline (leave_prompt): the prompt model `UI80-3_m2 take 2` paints CANCEL with a bevelled rim and four rivets (MEASURED on `button.iron.png`), and 2.2 follows it.
- The thin gold rim look of UI72 (refund_confirm, upgrades): both writers propose no rebuild (STATED).
- Hairlines, upright rules, the card's foot strip: by code.
- `card.frame.cosmetic.1` to `.6`, `bubble.count`, `timer.flourish`, `bar.boss.notch`, key caps: not compared, no reference found (UNKNOWN).

## Art owed, not kit

Paintings and layers the writers lettered K; they are not kit pieces and are not in this order (STATED by the digest's "Art owed" table):

- Chest art (the chest from the front, light, coins); vortex, rays, cracks and shards (evolution, fusion).
- Portraits: helmet busts, mount heads, the rider portrait (loadout, outfitter).
- Backdrops: hall, courtyard, stable, forge, the keep at sunset, the scene behind Settings.
- The Greatsword rider (title, main_menu); the eight mount reveal paintings and the mount's picture (mount_won).
- Stable stage layers and cloth swatches; Store banner and card frame art; the three dye swatches (codex_achievements).
- Land view ground and fog; the realm painting, fog, road and lord flags (world_map); the HUD's field.
- Defeat scene; the fallen rider and the aura (revive); land rule marks (roots, pools); lord phase scenes.
- The faint sun emblem in the credits well; the pale sketch on the Upgrades parchment; item and partner pictures (whetstone and the like); the rider on his plinth, wall banners, armour portraits.
