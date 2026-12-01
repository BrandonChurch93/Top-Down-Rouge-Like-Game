# G2 rulings by the lead (composed screens). PROPOSALS of the lead under Brandon's words of Nov 30, 2026, about 12:30 AM MT; his to overturn.

## G2R-1. A prompt's title is laid for its key's widest fill (2:54 PM MT, Mon Nov 30, 2026)

Asked by the library builder (its note of 2:50 PM; `dk/LIBRARY-2-NOTES.md` section 2), with the Store writer's objection.

Ruled: the library's way stands. A prompt has one size whatever it names.

- MEASURED by me: the plan's own text file gives this title two lines. `GAME-PLAN-text.md` line 461: `menu.upgrades.buy_title`, `BUY {item_caps}?`, room 312/22/2 (312 pt wide, 22 pt, two lines). The two-line room is the plan's, not the library's invention.
- One panel for every item: the two buttons stand in the same place from one purchase to the next. A panel that grows with the name moves them.
- The lint then reads one box and every fill fits it by construction. A growing panel needs a second proof, per shape and per text size, that the grown panel still fits; that is more that can go wrong for no gain the player sees.
- Condition, which answers the Store writer's point: a title with fewer lines than its room is centred in the room, top to bottom, so that a short name does not hang at the top with a hole under it. To be seen by me on the short-name picture at review; if it still reads as a hole, the remedy is the panel's spacing, not a growing panel.
- Not ruled here: the other proposals of section 2. They stand as built until the review with pictures.

## G2R-2. Answers to the compose tool builder's job 4 report (4:16 PM MT, Mon Nov 30, 2026)

PROPOSALS of the lead; Brandon's to overturn. The builder's mails are of 4:13 and 4:14 PM MT.

1. The kit loads into `parts/`: go, as KIT-RULINGS-2 already says (KP42's filing line and Part 5 d: the screens are composed from the whole kit, each piece with its status; a composed screen prints under it every part it uses that is not `passed`; no screen is final while it uses one). Order: first the scratch run of ticket 78 (two pilots and the 36 examples from a scratch parts folder that points at the kit); if the tool itself raises no error there, load at once and tell every layout writer which pieces changed size or kind. A MISS that a real piece causes in a layout is the writer's to fix, not a reason to wait.
2. The loader points by default and copies only with a flag (`g2/COMMON.md` line 30: "Never copy the repo's pictures; point at them"). The flag is for a release that has to stand alone.
3. The loader takes the kit's caps, corners and kinds from `kit_parts_measured.json`, not the tool's own fit. Why: the kit's checks were read at those slices, so a piece composed at another slice is not the piece that was judged, and its status would not carry. Cut: the cut the kit's status names as standing (the second cut where one is named, KP42; for example KP43's 165/165 px), else the stock cut. The six pieces the kit calls fixed are laid whole and never stretched; a layout that asks one at another shape gets a MISS. Where the tool's fit and the kit's measure differ by more than 5 px, the builder sends me the table (piece, kit number, tool number, which it believes and why); I pass it to the reference chat. `banner.danger`: STATED by the builder that its own cap finder is wrong there.
4. `slot`: it follows the kit's kind (fixed, laid whole), so its frame line scales with the slot. If the piece carries its own painted floor, no floor is drawn behind it and no number is needed. If the tool still draws a floor behind it, one number for all shapes: half of the piece's own band depth at its drawn size, measured by the builder on the filed piece (414 x 414 px) and reported with the pixels it moves. A rounded px value per shape is not a design number (KG6).
5. A locked element that is selected or has focus shows its gold glow and its focus ring at full strength, drawn outside the locked filter. The filter greys the content only. One locked look on every screen that has a locked thing (Stable, Outfitter, Loadout, Store, Codex). (Corrected 6:17 PM MT, Nov 30, 2026: this list named Upgrades. Nothing in Upgrades is locked; its blocked states are short of gold and maxed, and LR439 draws no padlock there. Found by the menu rows writer.) Why: what is selected is a different fact from what is owned; a greyed glow hides where the player is. Outside practice (STATED, search excerpts read at 4:15 PM MT, pages not opened in full): "Focus indicators should not become invisible on any focusable element" ([Xbox Accessibility Guideline 113](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/113)); Vampire Survivors shows locked characters in the grid in blue-grey with a translucent silhouette ([Vampire Survivors Wiki, Characters](https://vampire.survivors.wiki/w/Character)) and lets the player preview them ("Locked characters can now be previewed in Character Selection", [Perfectly Nintendo's update list](https://www.perfectly-nintendo.com/vampire-survivors-switch-all-the-updates/)). This changes pictures only where a locked element is selected; the writers of those screens make them again and open them.
6. Status of a part with none: `placeholder` if flagged, else `not judged`: confirmed. Both print under the screen like a fault.
7. New MISS "words inside the piece they are on": confirmed as a miss. The covered-text test: confirmed.
8. The emblem's values in `styles.json` stand as start values until a seat reads them on a panel at phone size; the icon is still Brandon's pick (KG7). The seal finder must be proved on the kit's blank crest before the emblem is asked for outside the template.
9. A time limit on the browser: make it. A dead browser must end the run with a non-zero exit and the screen's name, never stand still. The limit: three times the slowest good render the builder has measured under load, and not under 120 s; one retry, then the error.

## G2R-3. The line `run.chest.choice_closes_fusion` has no state to be shown in (5:33 PM MT, Mon Nov 30, 2026; a later row than LR472, numbered in the next pass)

Asked by the evolve layout writer (its report of 5:32 PM MT): the line cannot be shown truthfully. PROPOSAL of the lead; Brandon's to overturn.

- MEASURED by me (`game-plan/GAME-PLAN-catalogue.md`, the fusion table, lines 197 to 204): six fusions, twelve parents, no weapon a parent of two. STATED `game-plan/GAME-PLAN-exact-rules.md` D3: "A fusion needs both parents carried at cap; an evolved parent counts", so an evolution closes no fusion; D4: "any recipe that needs a consumed parent is now unavailable". STATED `game-plan/GAME-PLAN-text.md` line 207, the key's own note: "Only if a recipe is actually closed; never merely because a parent evolved". So with the catalogue as it stands the line is never true: the writer is right.
- Ruled: (1) No picture of the choice, and no moment of any layout, shows this line. A picture of a state the game cannot reach would be copied by the builder as if it were one (the reason of LR95). (2) The key stays in the text file. It is the wording of a rule that stands (D4), for a catalogue in which one weapon is a parent of two fusions; its row's note gains: "No state shows this with the six fusions of the catalogue (each of the twelve parents is in one fusion only). Kept for a catalogue where a weapon is a parent of two." (3) The layout keeps the line's place: it stands where `run.chest.choice_closes` stands, in the same room (300/14/2) and style, under it when both apply. The fit lint measures it with its longest fill at 100%, 125% and 150% and prints the reading under a heading "reserve lines"; that number is the whole proof asked. (4) The fixture `closes_lines` shows `run.chest.choice_closes` and `run.chest.choice_closes_both`, which the catalogue can reach, and nothing else.
- Why not retire the key: D4's rule would then have no words the day a seventh fusion shares a parent, and the builder would have to invent them. Why not show it with a caption saying it is a test: a caption that corrects a picture leaves the picture wrong.
- Vampire Survivors and Survivor.io: UNKNOWN, not looked for.
- Owed: the note of (2) into `game-plan/GAME-PLAN-text.md` line 207 (to the text file integrator).

## G2R-4. Where a frame is sliced: the kit's run, not its corner number, where the corner's art reaches past the number (6:00 PM MT, Mon Nov 30, 2026; a later row than LR472, numbered in the next pass)

Asked by the compose tool builder (its mails of 5:52 and 5:58 PM MT; `README.md` of the tool, last block). PROPOSAL of the lead; Brandon's to overturn.

- The fault. The first panel made of real kit pieces showed a small mark at every join of the frame's run. MEASURED by me on the kit's record (`references/kit/parts/kit_parts_measured.json`, `panel.frame`, 1439 x 917 px): corner numbers 85 to 88 px; runs T 107 to 1316, B 124 to 1315, L 99 to 822, R 100 to 821. STATED by the tool builder, MEASURED by it on the piece: three of the four corner plates reach about 123 px. A slice at the corner number leaves the end of the plate in the run, and the run is laid mirrored, so the plate's end shows at each join.
- Seen by me, 5:59 to 6:00 PM MT, four pictures opened at one piece pixel to one picture pixel (`dk_compose/proof/run_reach/`, made by the tool builder with the tool's own frame maker, no browser): `panel_frame_before.webp` carries a chevron on the top rail and on the bottom rail at the join (x 371); `panel_frame_after.webp` carries none, and the rails read as one piece. `card_frame_cosmetic_1_before.webp` shows a thin dark line across both rails at each join (x 548 and 1110); in `card_frame_cosmetic_1_after.webp` the lines are still there and fainter (x 556 and 1109).
- Ruled: (1) The loader's rule stands. For each side of a hollow frame the slice is the kit's corner number, or where the kit's own run begins on that side (the further in of the two rails that share the side) when that lies further in than the corner number and no more than `RUN_REACH` = 1.5 times as far. The corner is laid whole and unscaled as before; only the run is laid along. (2) 1.5 is a start value and is tied to this kit. MEASURED by me from the same record, all ten hollow frames that give both numbers: the sides where the run begins past the corner number fall in two groups, 1.02 to 1.43 times the corner number (`panel.frame` 1.43, 1.41, 1.18, 1.12; `card.frame.default` 1.28, 1.25; the three `card.frame.cosmetic` frames 1.02 to 1.25; `card.frame.gold` 1.18) and 8.14 to 13.39 times (`field.text` left and right, `panel.parchment.frame` top and bottom, where the kit narrowed the run to a stretch free of painted specks, picks 61 and 65). One side lies between: `field.text` top, 52 px against 33 (1.58), not taken. (3) The loader's report `proof/KIT-LOADED.md` gains, for every frame, one line per side that names which number was used (corner, or run), and lists every side where a run bound past the corner number was not taken, with both numbers. Those sides are looked at on the first composed screen that lays that piece along that side. (4) The six frames whose slices changed (`panel.frame` 124/100/124/96 px, `card.frame.default`, `card.frame.gold`, `card.frame.cosmetic.1`, `.4`, `.6`) are composed with the new slices from now on; the layouts do not change, because a layout names a part and not its slice.
- Not settled by this, and said so: (a) the thin dark line where a mirrored run of `card.frame.cosmetic.1` and `.4` meets itself. It is the grain, lit from one side, meeting its own mirror picture; the slice rule does not remove it. Whether it is seen at phone size is UNKNOWN. It goes to the reference chat as a kit fault to read (the kit lists `.1` as `not judged`, "frame read not yet run", and `.4` as a fault, "All sides lack even length."), with the two pictures. (b) `panel.frame` is listed by the kit as a fault, "The joins failed the phone-size test." Whether that test cut at the corner number, so that this is the same fault, is UNKNOWN; asked of the reference chat. (c) The kit's record keeps its own numbers. The slices the game is built from are the ones in the compose tool's `parts/parts.json`, which the layouts are proved on; the uses table that goes to the reference chat when all screens pass (KG24) carries them.
- Why the run and not a new corner measure: the kit's run bound is a number its cutter measured as the start of the stretch that may be laid along, so nothing is invented here; a corner that holds a little more plain rail costs nothing, a run that holds the end of a plate shows at every join. Why a cap: where the kit narrowed a run to dodge specks, the bound lies hundreds of px in and says nothing about the corner's art; a corner 442 px wide would not fit a text field.
- Vampire Survivors and Survivor.io: UNKNOWN, not looked for. This is a point of how painted pieces are laid, not of what a player meets.

## G2R-5. Buttons on the kit's riveted plates (6:50 PM MT, Mon Nov 30, 2026; a later row than LR472, numbered in the next pass)

Asked by the layout library builder (its mail of 6:40 PM MT, point a; `dk/LIBRARY-2-NOTES.md` section 2, THE KIT'S REAL PIECES (c)). PROPOSAL of the lead; Brandon's to overturn.

- Seen by me at one picture pixel to one screen pixel. `out/pause/pause_build_upright_phone.webp` (made 6:37 PM MT on the real pieces): four buttons, two by two, each 158.5 pt wide with an icon and a word; the icon of `RESUME` touches the left rivet and its last letter the right one, the last letter of `SETTINGS` touches its right rivet, `RESTART` stands a hair from it, `LEAVE` has room. `out/chest/chest_summary_redraw_1_upright_phone.webp` (5:51 PM MT): on `Redraw (1)` the icon lies over the left rivet and the closing bracket over the right one. What Brandon was shown in Round 6: `UI61-3_m1 take 2` (upright Pause), three buttons one under the other at the panel's width, words only, far from the rivets; `UI61-1_m1` (computer Pause), four buttons one under the other, each with an icon and a word, with room to the rivets.
- MEASURED by me on the kit's pieces (`references/kit/parts/`, the rows from 40% to 60% of the height, a column counted as marked where it differs from the plain run's median colour by more than 45 over the three channels): `button.gold.normal` (2020 by 202 px), the rivets end 84 px from the left end and 83 px from the right; its slice numbers (`caps`) are 127 and 152. `button.iron.normal` (1983 by 179 px): 76 and 75 px; caps 88 and 87. `button.small.gold` and `button.small.iron` (221 px high): 22 px, no rivets.
- Ruled:
  1. A button keeps its rivets, on every screen and at every width. No plate without rivets is made for buttons. Why: in this kit the rivets tell a button from a tab, a row and a chip (RULINGS-5 L15 (2) took them off the selected tab for that reason: "the main button, which keeps its rivets"); a narrow button without them would be a second look for one control.
  2. A button's word, and its icon where it has one, stand on one line in the run between the rivets, at least `S.pad_s` (8 pt on the phones) clear of each rivet: the gap the library already keeps between a button's icon and its word, so that a rivet, an icon and a word stand evenly. Nothing touches or covers a rivet. The word is never set under its role's size and never broken over two lines to fit.
  3. The run is read on the piece where the word stands: from the inner edge of each rivet in the middle rows of the plate. The slice numbers are not that measure; they say where the end's art stops over the plate's whole height. By the numbers above a main button 56 pt high has its rivets end 23.3 pt in (the library took 35.2 and 42.1, and twice the longer), a second button 52 pt high 22.1 pt in (the library took 25.6). A main button 158.5 pt wide therefore has 112.2 pt between its rivets and holds 96.2 pt of content with the air of point 2; a second button of that width holds 98.6 pt. The tool's own note counts 81.2 pt between the ends of the gold plate.
  4. Where a group of buttons cannot hold every button's content so, the layout takes the first of these that does, and the same one for every button of the group: (a) each button the width its content needs, where the row has it (buttons side by side need not be equal); (b) the words without the icons; (c) the buttons one under the other at the group's full width, the main action first, with their icons where every button of the group then holds one.
  5. A prompt's two buttons follow the same order; stacked, the confirm stands above `Cancel` (N5 of `lead/integrate2/NEW-SMALL-RULINGS.md`).
  6. Once the library reads the rivets from the piece (point 3), a button whose content does not stand in its run is a MISS in the lint, not a warning; no picture passes with a word on a rivet.
- What follows on the upright Pause. MEASURED by the compose tool (`out/pause/pause_build_upright_phone_measures.json`): the words alone are `RESUME` 81.4 pt, `SETTINGS` 84.7, `RESTART` 78.2, `LEAVE` 54.6; with their icons 117.4, 117.6, 112.2 and 80.5. Against 96.2 pt on the gold plate and 98.6 on the iron, the two rows of two stand with words only, and three of the four do not stand with their icons. A button's label does not grow with Text size (RULINGS-3 T1 point 1), so this holds at 125% and 150% as long as that ruling stands (its point 5 is a trial not yet run).
- Why words before stacking: on the upright phone four buttons one under the other take 120 pt more than two rows of two (56 + 3 x 52 + 3 x 8 against 56 + 8 + 52), nearly two rows of the Build list; the word is the button's name in the text file, and the icon is an ornament that Round 6 itself left off the upright buttons.
- Vampire Survivors and Survivor.io: UNKNOWN, not looked for. This is a point of how this kit's pieces are laid; the pictures Brandon was shown are the guide.

## G2R-6. One rule for what a frame holds (6:50 PM MT, Mon Nov 30, 2026; a later row than LR472, numbered in the next pass)

Asked by the layout library builder (points b and d of the same mail; notes (a), (b), (e), (g)). PROPOSAL of the lead; Brandon's to overturn.

- Seen by me at one to one, pictures made on the real pieces before the library's change: `out/pause/pause_build_upright_phone.webp`, the name `Whetstone` touches its row's upper inner line, `Rank 1` touches the line at the right and the rank marks stand on the upper line; `out/settings/stepper_choice_upright_phone.webp` (6:21 PM MT), the top of `Effect brightness` touches the row's upper inner line, the slider's knob touches the upper and lower lines, and the stepper's plate lies over the row's inner line above, below and at the right; `out/chest/chest_summary_redraw_1_upright_phone.webp`, the last line of the first card, `Couches 0.2 s sooner`, stands on the card's lower inner line.
- Seen by me at one to one on the ribbon (`out/land_rules/land_rule_la3_upright_phone.webp`, made 6:48 PM MT; `out/found_banner/found_banner_upright_phone.webp`, 6:37 PM MT): the land's rule line touches the ribbon's inner line at the left, at the right, above and below; the found weapon's name stands on the lower line, and the weapon's picture lies over the ribbon's band at the left and reaches past the ribbon above and below.
- Ruled:
  1. `w.frame_in` is the one rule: what a framed piece holds starts at the frame's band plus a quarter of `S.pad_s` (2 pt on the phones). It holds for every framed piece: the cards (dark and gold among them), the row plate, the ribbon, the tooltip, the text field, the parchment.
  2. `S.card_in` is no number of its own any more. On the phones a dark card holds its content 10.6 pt in (band 8.6) and a gold card 12 pt in (band 10.0), rounded as the library rounds.
  3. RULINGS-3 T1 point 3 is amended: `spare padding down to 8 pt` becomes `spare padding down to the frame's band plus 2 pt, never under 8 pt`. Why: on the real pieces 8 pt puts a card's words on the dark frame's inner line and under the gold frame's.
  4. RULINGS-3 F12 is amended the same way: `ribbon.caption` keeps its band plus 2 pt (13 pt) on all four sides of what it holds, a picture included, not 8 pt above and below its words. One line of 12 pt then stands in a ribbon 40.5 pt high, not 36 (MEASURED by arithmetic: 14.4 + 26). `S.ribbon_pad` follows the rule.
  5. The five layouts that stop at Text size 150% with this (chest `chest_war_chest`, sideways; level_up `hand_focus_first_card` and `hand_key_caps`, upright; loadout `focus_ride_out`, sideways; outfitter `focus_tab_grid`, sideways): their writers take the give-ups of T1 point 3 in order and send the lead what still misses, with the numbers and a picture. No layout keeps 8 pt in order to pass.
- Why: a word on a frame's line is seen by every player on every card of every hand at Text size 100%. A layout that stops at 150% is met by few, and the ruled give-ups are there for it. One number of air inside every line also makes the pieces read as one kit.
- Not seen by me yet: a picture made with the rule. The library builder's example run (ticket 129) is the proof; I open it when it lands.

## G2R-7. The panel's inset and the focus ring (6:50 PM MT, Mon Nov 30, 2026; a later row than LR472, numbered in the next pass)

Asked by the layout library builder (point c; note (f)). PROPOSAL of the lead; Brandon's to overturn.

- STATED by the library builder, MEASURED by it: `panel.frame` has a band of 11.0 pt and the focus ring reaches 7 pt outside its control. With `S.panel_in` 18 pt on the upright phone the ring is left 0 to 0.2 pt, with 16 pt on the sideways phone it lies about 2 pt over the band; the iPad (20) leaves 2 pt and the computer (28) 10.
- Seen by me at one to one (`out/import_save/focus_cancel_sideways_phone.webp`, made 6:10 PM MT on the real pieces): the ring of `CANCEL` lies on the panel's band at the left, runs on the panel's inner line along the bottom, and its corner lies on the panel's corner plate.
- Ruled: `S.panel_in` is at least the panel's band, the ring's reach and 1 pt: 19 pt on both phones. The iPad and the computer stand. The room comes from the content, as it does for the ring inside a scroll window (`w.Scroll(ring=True)`).
- Why: the ring is gold and so is the band's line; where they touch they read as one shape, and the player with a controller or keys loses the mark of where he is. The Xbox guideline the earlier ruling leaned on says the focus mark must not become invisible on any focusable thing ([Xbox Accessibility Guideline 113](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/113), as G2R-2 point 5 reads it). The cost is 2 pt of width inside every panel on the upright phone and 6 pt on the sideways phone.
- Owed by the library builder: every module in memory at the three sizes with the new number; what stops is reported to the lead with its writer's name.

## G2R-8. A full bar reads full (6:50 PM MT, Mon Nov 30, 2026; a later row than LR472, numbered in the next pass)

Asked by the layout library builder (point e; note (d)). PROPOSAL of the lead; Brandon's to overturn.

- STATED by the library builder: `w.bar` now lays the fill in the track's well, inside the pointed caps; the tool has no fill cut to the well's shape, so a full bar leaves the track's two points dark.
- Ruled: a full bar is filled to the ends of its well, points included. The compose tool gets a fill masked by the well's shape, and `w.bar` asks for it. Until then a picture with a full bar carries the tool's note and is not signed off.
- Why: a health bar at 112 of 112 with dark points reads as not quite full. A number and its bar must say the same thing, and the first bar a player sees in a run is a full one.

## G2R-9. Five points of the layout library builder after G2R-5 to G2R-7 went in (7:26 PM MT, Mon Nov 30, 2026; a later row than LR472, numbered in the next pass)

Asked by the layout library builder (its mail of 7:20 PM MT its clock, points 1 to 5; logged in `INBOX-FOR-REVIEW.md`). PROPOSAL of the lead; Brandon's to overturn. Its counts are STATED by it, not checked by me: 3477 layouts at three text sizes, 3464 build, 13 stop.

1. The frame rule is a floor, not a new number for every shape (amends G2R-6 points 1 and 2). What a framed piece holds starts at the frame's band plus a quarter of `S.pad_s`, or at the inset the shape had before, whichever is larger. So the computer's cards keep 14 pt (the rule alone would give 11.5 for a dark card and 13 for a gold one), and the iPad's rise from 10 to the rule's number. Why: G2R-6 was ruled on faults I saw on the phones, words standing on a frame's inner line. On the computer no word stood on a line and nobody asked for less air; a rule made to keep words off a line must not take air away where there was more.
2. One room for a card in all its states, and for cards shown as one set (amends G2R-6 point 2). A card that can change its frame (dark to gold when an achievement is finished, a hand's card when it is chosen) holds its content in the same place in every state: at the inset of the widest band it can wear, plus the quarter pad. Cards shown together as one set (a hand, a grid, a list) all use one inset, the largest among them. On the phones and the iPad that is the gold card's 12 pt for every such card; a card that is never gold and stands in no set with a gold one keeps the dark card's room. The same holds for any other piece whose frame changes with its state (a row that is selected, a field in focus). Why: with two rooms the words of a card move and can wrap again at the moment it turns gold, and in a hand the chosen card's lines stand 1.4 pt off its neighbours'. Words that move when a state changes are a known fault of interfaces: "Unexpected layout shifts can disrupt the user experience in many ways, from causing them to lose their place while reading if the text moves suddenly" ([web.dev, Cumulative Layout Shift](https://web.dev/articles/cls/)); the usual cure is to keep the border's room in every state and change only its look ([css.dev, the border property](https://css.dev/properties/border): "Give the element a transparent border of the same width from the start and change only the color"; both read by me as search excerpts, the pages not opened in full). The cost is 1.4 pt of line width at each side of a dark card that has a gold state.
3. Skip: confirmed. Skip keeps its icon and its word and is as wide as they need between the rivets (132 pt on the phones, 185 on the computer), never narrower than 2.4 times its height. It is G2R-5 point 4 (a). A module that cut Skip's room at the old width takes `chrome.skip_w(S)`.
4. One group, one step: confirmed, a lone row does not keep its icon when another row of its group cannot hold one. Before a group gives up its icons the module tries G2R-5 point 4 (a) in earnest: on a wide shape the column that holds a pair is made as wide as the pair asks, where the screen has the room (the Pause writer did this on the sideways phone: 314 pt, all four buttons with icons). Only where that room is not there does the whole group show words alone. Why: Brandon was shown both in Round 6 and never a mix: the upright Pause with words only (`UI61-3_m1 take 2`) and the computer Pause with an icon on every button (`UI61-1_m1`). Buttons of one menu that differ in whether they carry an icon read as an oversight, and the second button of the group (`SETTINGS`) would differ from its equals below it. A wide button with its word alone in the middle is what the upright Pause already shows.
5. The measure is taken for the cell that is drawn: confirmed. A helper that fits words measures the box `Box.across()` lays on the half point grid, not the plain share of the row.

The 13 stops are their writers' (G2R-6 point 5; the same holds for the stops that come from G2R-7): each takes the give-ups of RULINGS-3 T1 point 3 in order and sends the lead what still misses, with the numbers and a picture. `kit_swatch` is a proof sheet and no screen of the game: its maker moves its tooltip inside `S.page`; no ruling hangs on it.

Vampire Survivors and Survivor.io: UNKNOWN, not looked for; these are points of how this kit's pieces are laid.


## G2R-10. A tool's cap on a narrow plate; one plan of the hand for every device (8:08 PM MT, Mon Nov 30, 2026; a later row than LR472, numbered in the next pass)

Asked by the level up writer (its mail of 7:34 PM MT): R18 (LR351: the cap at the tool's trailing end, inside the button, never taking room from the word or the count) against G2R-5 point 2 (nothing covers a rivet; content `S.pad_s` clear of it) on a tool 176.5 pt wide. PROPOSAL of the lead; Brandon's to overturn.

- Seen by me at one picture pixel to one screen pixel, pictures I made on the writer's code at the front of the queue (`/tmp/lead_view/g2r10/`, 7:45 to 7:51 PM MT): the upright phone on touch, with the cap over the trailing rivet (the writer's (C), its code before the change) and with the tools one under the other (its (A)); the tools of each alone; the sideways phone, the iPad's and the computer's tools on (A). (A) on the upright phone gives up the `LEVEL UP` title plate at 100% and, by the writer's count, scrolls the cards at 125%; on touch the same page keeps the plate and stands whole at 100% and 125% (MEASURED by me from `out/level_up/` measures). (C) on the upright phone is the touch page with four caps on it and nothing else moved. On the three wider shapes (A) reads well: both rivets, the cap between the word and the trailing rivet.
- MEASURED by me on the kit's piece `button.iron.normal` (1983 by 179 px, the rows from 40% to 60% of the height, a column marked where it differs from the plain run's median by more than 45 over the three channels): at the trailing end the frame's band takes 0 to 24 px and the rivet 37 to 73 px; at the leading end 0 to 24 and 39 to 75. On a plate 52 pt high that is a band 7.3 pt wide and a rivet from 10.7 to 21.5 pt in at the trailing end (11.3 to 22.1 at the leading end): the rivet's own air to the band is about 3.5 pt.
- MEASURED by me from the plan: a run holds at most 2 Rerolls, 1 Hold and 1 Banish (`BALANCE.md`: `starting_rerolls` 1, `extra_reroll_charges` 1, `starting_holds` 1, `starting_banishes` 1; no file gives a charge inside a run), and Skip pays `skip_xp_share` 0.10 of the level's cost, which at run level 199 (the text file's longest `{run_level}`) is 8 + 10 x 198 + floor(0.6 x 198 x 198) = 25,510, so 2,551. The tools were being sized for `99` charges and `+99,999 XP`. N17 of `lead/integrate2/NEW-SMALL-RULINGS.md` sets the two bounds to what the plan can reach.
- STATED, peers and guidance (pages read through an extract, Nov 30, 2026): "Detect the active device and swap glyphs live" and "Give glyphs their own sprite set with consistent optical size, so a round PlayStation glyph and a letter-based Xbox glyph do not change the width of the prompt bar" ([H. Idris, Designing game UI for controllers](https://h-idris.com/blog/controller-ui-navigation.html)); "Clearly display corresponding gamepad button icons next to interactive UI elements" and "keeping on-screen guide icons updated to match the reassigned inputs" ([Android, Recommended practices](https://developer.android.com/games/sdk/game-controller/recommended-practices)). Vampire Survivors with a controller: UNKNOWN, no picture found (practice R4). Survivor.io: touch only.

Ruled:

1. One plan for every device. On a shape at a Text size the hand's parts (title, build strip, cards, tools, helper lines) stand at the same places whichever device was used last. The caps are the only thing that comes and goes. Inside a tool the icon and the word are centred in the room the cap leaves; nothing outside the plate moves. Why: the caps follow the last device used (R18, practice R4), so they appear and go within one hand, as when a thumb touches the glass while a pad is held. A page that lays itself again at that moment moves the card under the thumb. The peers swap the glyph in place and keep the prompt's width.
2. The plan is made once for the widest cap each tool can show with the bindings in force, over the keys and the three controller sets, and touch stands on the same plan without caps. With the default keys that is the controller's cap (`LB` and `RB` are wider than a letter key). A changed binding is the only thing that lays the hand again, and it does so for every device alike.
3. How a tool holds its cap: the first of these that holds, the same one for all four tools (it is G2R-5 point 4 with one step added, and G2R-9 point 4, one group one step, stands):
   - (i) Between the rivets: icon, word, `S.pad_s`, cap, the whole `S.pad_s` clear of each rivet (the writer's (A) plate). Cells equal, or each as wide as it needs (G2R-5 point 4 (a)).
   - (ii) The cap in the trailing rivet's seat. The trailing rivet is not drawn; the cap stands with its trailing edge where the rivet's trailing edge stood (read from the piece, 10.7 pt in on a plate 52 pt high) and is centred on the plate's height. The icon and the word are centred in the room from the leading rivet's air to `S.pad_s` before the cap. The leading rivet stays, and so does the icon: the pick step puts the same icon on the cards (R16 point 3), so it is given up after the rivet, not before.
   - (iii) As (i) without the icons. (iv) As (ii) without the icons.
   - (v) The tools one under the other at the room's width, in the first of (i) to (iv) that holds there, the helper line beside each tool where it fits (the writer's built (A) page).
4. A step holds on a shape at a Text size when every tool stands so at its longest fill (N17) and the touch hand keeps what it keeps there today: the title plate where it has one, the cards whole where they stand whole, R20's order where they do not.
5. This is the one exception to G2R-5 points 1 and 2, and it is only for a level up tool that shows a cap at step (ii) or (iv): its trailing rivet gives its seat to the cap. The plate keeps its shape and its leading rivet, so it still reads as a button. No other button carries a cap inside it (the library's `button()` takes none), so no other button may use the seat.
6. What I expect, by my sums on the writer's module with N17's bounds; the writer measures it and the lint decides: the upright phone takes step (ii) in the touch page's two by two grid (cells 176.5 pt; needs 163.5, 167, 171 and 173 pt at 100%, and 165.5, 170.5, 173 and 176.5 pt at 150%, where Banish and Skip may differ by a few points under (a)); the sideways phone takes step (i) on a rail as wide as the capped tools need (about 193 pt, against 202.5 pt at the old bounds), and touch stands on that same rail; the iPad and the computer take step (i) in their rows as built. If the sideways hand does not hold at a Text size on that rail, it takes step (ii) there (about 173 pt).
7. The seat's paint. The compose tool draws a plate asked with a seat without its trailing rivet: the rivet's box, read from the piece, is filled from the plain run beside it, and the lint ends that plate's run at the rivet's outer edge on that side. It is a derived piece, STAND-IN, and the cap covers nearly all of it. The reference chat is asked for the painted end with the kit's other gaps. Until the tool has it, the writer's pictures may show the cap laid over the rivet; that is not a pass, it is a wait.
8. A key with a long name. A tool's key can be set to any key (`GAME-PLAN-settings.md`, Remappable keyboard actions), and the cap shows the bound key (XAG 107). Points 2 and 3 already answer it: the plan is made for that cap, and step (v) holds any cap the room's width holds. The writer measures, without pictures, where the plan lands on each shape with Reroll's key set to `Space` and to `PageDown`, and reports a miss if step (v) fails.

Rejected: (A) as the upright phone's page (it costs the title plate and a scroll for a cap, and lays the page again when the device changes); (B), the cap half over the plate's upper corner (it lies over the card or the helper line above, whose gaps are 8 pt, and R18 puts the cap inside); keeping a cap's room free on touch plates (the upright phone, the main case, would pay with its title plate for a device few use there).


## G2R-11. The body under a header starts clear of a focus ring (8:27 PM MT, Mon Nov 30, 2026; a later row than LR472, numbered in the next pass)

Asked by the layout library builder (its mail of 8:26 PM MT its clock), on a find of the Settings writer. PROPOSAL of the lead; Brandon's to overturn.

- Seen by me at one picture pixel to one screen pixel (`out/settings/focus_group_tab_upright_phone.webp`, made 7:59 PM MT, the state before the Settings writer's own room): the gold ring of the focused `Display` tab, the first thing under the header, runs into the header bar's lower rim; ring and rim read as one drawn fault.
- STATED by the library builder, read by it in `dk/chrome.py` and `styles.json`: the bar is drawn to the header row's foot plus `S.pad_s / 2`, the body starts at the foot plus `S.gap`, which leaves 4 pt on the phones and the iPad and 5.5 pt on the computer; a focus ring reaches 7 pt. Its count in memory, every module at three Text sizes: 3513 layouts, 0 stops and 0 library misses before and after the change. Not measured by it: the pictures.

Ruled:

1. `chrome.header` starts the body the ring's reach and 1 pt under the drawn bar: 8 pt on every shape (was 4; computer 5.5). Under a banner nothing changes.
2. It is the header's rule, not each module's. A module that kept its own room for this gives it back (the Settings writer's sum turns to 0 by itself).
3. It goes live in one stamp together with G2R-12's library changes, so each writer runs its screens again once. The builder then mails every writer one line.
4. The proof is a picture: the focused first tab of Settings on the upright phone and on the computer, at one to one, with the ring clear of the bar's rim. The Settings writer's next run gives it.

Why: the first thing a player with a pad or keys focuses on a screen is the first thing under its header, and a ring lying on the bar's gold line reads as a drawing fault there. One rule in the header cures every screen alike; a cure per module would leave the screens of one game with unlike tops, and each writer would have to remember it. The cost is 4 pt of height on a phone, which no module's sums miss.

Vampire Survivors and Survivor.io: UNKNOWN, not looked for; this is a point of how this kit's header and ring are laid.


## G2R-13, Part 1. The look: a composed screen is built to its painted reference. The standard, the type, the sizes per shape, the shared parts (10:16 PM MT, Mon Nov 30, 2026; a later row than LR472, numbered in the next pass)

Asked by the lead's own look review (begun 9:00 PM MT), by the nineteen writers' `DIFF.md` files (collated in `round7/look_diff_collator/DIGEST.md`), by the layout library builder (`dk_compose/dk/LOOK-FORMS.md`), the four reference measurers and the kit comparer. PROPOSAL of the lead; Brandon's to overturn. Part 2 answers the writers' questions family by family. G2R-13a corrects a number of this part where a measurer's summary shows it wrong; it changes no form.

- Seen by me, reference beside composed (sheets made with `look/sbs.py`): `out/hud/look/hud_wave_upright_phone.jpg`, `hud_lord_fight_upright_phone.jpg`, `out/codex_bestiary/look/grid_upright_phone.jpg`, `out/store/look/tab_weapons_upright_phone.jpg`; a 4 times crop of the painted Level up card beside the composed one (`/tmp/lead_view/look2/card_zoom.jpg`, `tools_zoom.jpg`); the heads of the painted upright menus in one strip (`/tmp/lead_view/look3/headers_upright.jpg`); the painted Buy and locked-mount prompts (`/tmp/lead_view/look3/ui80_pair.jpg`). On every one the composed screen reads poorer than the painting: smaller and thinner words, a second typeface the painting does not have, heads without the seal, thick double frames round small pictures, parts left out or moved. It is not one screen's fault; it is how the library and the kit were set.
- MEASURED by the four measurers on ruler crops (`round7/look_measurer_upright_menus/SUMMARY.md` and `MEASURES.md`, 255 rows; `look_measurer_upright_run/MEASURES.md`; `look_measurer_wide_phone_ipad/raw.tsv`; `look_measurer_computer/table.md`), the medians per role taken by me from their rows at 10:01 PM MT. A size is the capital height over 0.676 (Vollkorn Bold). The paintings do not agree among themselves: the upright menus measurer finds the same role painted at clearly different sizes from screen to screen, outside the ruler's error.
- MEASURED by the kit comparer (`round7/kit_against_references_comparer/COMPARE.md`, `MISSING.md`, 39 sheets opened by it): 20 kinds of kit piece have another shape than the painting, 12 are plainer, 5 are the same.
- STATED: LR231's gate ("beside its painted reference at phone size a composed screen does not read poorer; if it does, the parts are painted again, not the screen"). Brandon, Nov 27, 2026: "we have to get reference photos on the visuals before we approve them and that means the UI, the landscapes, the enemies, the cosmetics, the mounts, the weapons." Brandon, Nov 28, 2026: "that way… our agent isn't just guessing."

Ruled:

### A. The standard and the proof

1. A composed screen's target is its painted reference's design at Text size 100% on that shape: what stands where, how large, how heavy, with what trim. A difference stands only under one of four letters. R: a ruling says otherwise, and the line names it. F: a floor (the touch size, the smallest letter, a word that must fit, the design box). C: the plan corrects what the painting shows (a word, a number, a rule of the game). K: the kit lacks the piece; the nearest piece stands in, the layout says `STAND-IN`, and the piece goes on the list for the reference chat. Every other difference is B: built to the reference.
2. A writer's own PROPOSAL that departs from the painting falls, unless this ruling or Part 2 names it. A proposal a writer withdrew stays withdrawn.
3. Where paintings disagree, one design and one size per role per shape is taken: from the model sheet named below, or from the cluster most of the sheets share. A writer does not pick its own screen's painting against the table.
4. Proof. For every moment and shape that has a reference: a sheet of the reference beside the composed picture at one scale (`look/sbs.py`), judged by a reviewer who did not write the screen, then opened by the lead. A screen passes G2 with both: the checks (make, lint, the text sizes) and the look.
5. Where a shape has no painting of a screen, the screen is laid by this ruling's tables and parts, in the arrangement of the nearest painted shape, and the sheet says `no reference`.

### B. The type

6. One voice (amends LR232's working pick; the typeface is still Brandon's to choose). Every word is Vollkorn. Bold (700): titles, button words, names, numbers, labels, stat lines, rank words, helper lines, badges, a prompt's lines. Medium (500): running text of more than one line on a dark ground (lore, a description, credits); on parchment it is judged at 600 on the first renders. Noto Sans stays only for a character Vollkorn lacks. Ink on parchment is the painted near-black, about (28, 20, 12), not brown. Lining, tabular numerals stay on. The change is in `styles.json`: the styles on `'font': 'text'` go to `'display'`. Why: on the 4 times crop every painted word, down to the foot line of a card, is one bold serif; the composed card set its lines in a regular sans in brown, and that one change is most of why it read as another, cheaper game.
7. The sizes, at Text size 100% (pt; the computer in px at 1920 by 1080). The cells are as G2R-13a left them at 10:40 PM (it lists every cell it moved and why); no cell is a working number any more.

| role | what it is | upright phone | sideways phone | iPad | computer |
| --- | --- | --- | --- | --- | --- |
| `display` | the head of a whole panel or of a reveal | 46 | 34 | 60 | 82 |
| `display2` | a panel's title inside a view, a prompt's title, a head that shares its line with a counter | 32 | 32 | 44 | 56 |
| `title` | the header's title | 28 | 28 | 52 | 72 |
| `head` | a detail's name, a box's own title, a total | 24 | 24 | 40 | 55 |
| `section` | a section head | 16 | 16 | 26 | 39 |
| `name_l` | the name on a choice card | 21 | 21 | 30 | 42 |
| `name` | a name, on up to two lines | 16 | 16 | 22 | 42 |
| `label` | a row's label | 20 | 20 | 26 | 32 |
| `body` | running text, a line of facts; in Bold a prompt's lines | 16 | 16 | 20 | 30 |
| `small` | stat lines, helper lines | 14 | 14 | 18 | 26 |
| `fine` | a foot line, a badge's word | 12 | 12 | 16 | 26 |
| `number` | a number that is read (price, count, time) | 18 | 18 | 24 | 38 |
| `value` | a value at a row's end | 16 | 16 | 22 | 34 |
| `number_l` | a reward's figure | 28 | 28 | 38 | 56 |

8. `display` is set by fit: the largest of four steps (1.0, 0.87, 0.74, 0.65 of the table: 46, 40, 34, 30 on the upright phone) that the head's room holds on one line. A head of three words or more, or one that holds at none of the four, is set in `display2` by its steps, on one line; if it holds at none of those it takes two lines in `display2` at the largest step that holds (painted so: `DELETE THIS SAVE FOR GOOD?`, `REFUND UPGRADES?`). The heads of one screen's moments share one size. (Rewritten 10:24 PM; see correction 8 under this part.) `display2` steps 1.0, 0.87, 0.75. `title` steps 1.0, 0.86, 0.72, then takes a row of its own. (A sentence on a name's case inside a title stood here; it fell at 10:36 PM, see correction 12: LR331 (5) TT5 stands, `BUY {item_caps}?`.)
9. The two phones share one scale for every word that stands free: names, labels, lines, values, numbers, section heads. Two things differ. The heads, because the sideways phone has 357 pt of height. And a word on a plate, which follows its plate's height (point 14): the sideways `main`, `hero` and `chip` are lower plates than the upright's. Why: it is one device turned in the hand; a word must not change its size when the phone is turned. MEASURED: the painted sideways sizes are the upright's within a point or two for names, values and section heads (16.5 against 16.7, 16.4 against 16.2, 15.4 against 16.4).
10. Lines. A paragraph keeps the library's pitch. Single lines stacked as a list (a card's stat lines, a panel's lines of gold) stand at 1.1 times their size (painted: 14.3 pt lines at 14.8, 15.4 at 16.8, 14.3 at 17.5).
11. Text size. A role that grows gains 25% and 50% of its own size at Text size 125% and 150%, but never more points than `body` gains on that shape (4 and 8 pt on the phones, 5 and 10 on the iPad, 7 and 14 on the computer). Which roles grow stays as the library has it; `display2`, `number_l` and the button words do not. Basis: [Apple's Typography page](https://developer.apple.com/design/human-interface-guidelines/typography) (in the larger sizes the large styles gain fewer points than body). A screen that misses at 125% or 150% takes G2R-5's cures; a screen that offers a choice (level up, chest, a prompt) then takes RULINGS-3 T1 point 3's order and never scrolls; any other screen then scrolls.
12. The iPad and the computer have their own scale (re-rules LR241 (1), "every LR223 and LR240 number is multiplied by 1.40", and the library's iPad type, which was the phone's). MEASURED: the painted iPad stands at about 1.3 to 1.6 times the phone's sizes and the painted computer at about 1.7 to 2.4 times (lines 18.3 pt and 27.6 px against 14.0; names 28.5 and 42.5 against 16.7; main plates 79.7 and 102.5 against 56.7). Why this is right and not only painted: a larger screen is read from farther away, and both competitors' interfaces grow with the screen rather than keep a phone's point sizes on a large panel (UNKNOWN as a cited source; it is how a game canvas that scales with the screen behaves, and how both look on a tablet). The computer's painted line of 27.6 px also meets the size asked for a screen read from a couch: "Console: Font size should equal or exceed 26 px at 1080p" ([Xbox Accessibility Guideline 101](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101)), which the 1.40 rule's 20 px did not; the same build is played on a television and on a handheld computer, where a 1080 layout is shown at two thirds. The floors stand: no touch rectangle under 48 pt on the iPad; the smallest text 18 px on the computer.

### C. Buttons

13. Kinds, plates and words (plate height / word size; pt, computer px). The phones' plates are LR223's and LR240's; the iPad's and computer's are the painted ones. The cells are as G2R-13a left them at 10:40 PM.

| kind | upright phone | sideways phone | iPad | computer |
| --- | --- | --- | --- | --- |
| `hero` (gold; the one action a view exists for) | 64 / 44 | 56 / 38 | 88 / 50 | 140 / 90 |
| `hero`, the Title's own | 86 / 54 | 64 / 44 | 100 / 64 (no painting) | 162 / 80 (no painting) |
| `main` (gold) | 56 / 32 | 52 / 30 | 80 / 38 | 102 / 56 |
| `second`, `danger`, `warn` | 52 / 28 | 52 / 28 | 68 / 30 | 90 / 45 |
| `second2` (iron; a word and a helper line under it) | 72 | 60 | 84 | 118 |
| `small` (in a row, a notice, a card) | 40 / 18 | 40 / 18 | 48 / 24 | 72 / 34 |
| `dock` (iron, icon at the left: STORE, STABLE, CODEX) | 56 / 18 | 52 / 18 | 80 / 28 | 96 / 36 |
| `tool` | 52 / 22 | 52 / 22 | 64 / 28 | 76 / 31 |
| `tab` | 52 / 18 | 52 / 18 | 64 / 26 | 75 / 38 |
| `chip` (mixed case) | 40 / 18 | 40 / 18 | 52 / 26 | 52 / 28 |
| Back box, gear | 48 | 48 | 56, gear 64 | 76 |

14. A word is set at its kind's size. On a plate of another height it scales with the plate. It steps down 1.0, 0.85, 0.72, 0.61 until it fits (`small`, `dock`, `tab`, `chip`: down to 15 pt on the phones, 18 on the iPad, 26 px on the computer; the computer's floor read 21 until correction 13's line on rows), then G2R-5's cures. No writer passes a size. `hero` takes the same ladder.
15. The word's room is from rivet to rivet, half of `S.pad_s` clear of each (amends G2R-5 point 2 for a word; an icon or a cap keeps the whole `S.pad_s`). MEASURED on the painted Buy prompt: `CANCEL` is about 109 pt wide on a plate 142 pt wide, and the painted rivets are smaller and nearer the plate's ends than the kit's. The kit's end is on the list for the reference chat (a rivet of about 6 pt, about 8 pt in); until it comes, a pair's words stand a step or two under the painting, noted K.
16. One group, one size. Buttons side by side, and rows of them stacked at one width, take the smallest step any of them needs. Unlike kinds in one group step together, each on its own ladder. Equal widths come first where that costs one step or less; otherwise each is as wide as its word asks. In a pair side by side both plates have one height, the taller kind's (painted: `CANCEL` and `BUY` are both 64.6 pt high).
17. A button's word stands on one line and never wraps. A tab gives up its side room (RULINGS-5 L15's 16 pt) down to `S.pad_s` before its word steps down, and a tab set has one size (rewritten 10:36 PM; correction 13 gives the whole order, with LR244 (2)'s two lines as the last cure).
18. `hero` is used only where Part 2 names it. A full-width gold button at the foot of a view (the Loadout's `RIDE OUT`, the Store's `BUY`) is a `main`: MEASURED 55 to 60 pt high, capitals about 24.
19. `small` keeps its drawn 40 pt on the phones (LR240 (4)): the painted row buttons are 39.2 to 40.8 pt high.

### D. Heads

20. Two forms, and the library's one head part takes both.
    - On the panel. Every panel that opens over play or over a menu, and every prompt: no plate. The seal with its sprigs stands on the panel's top edge and laps over it by 0.35 of its height; the word stands under it in gold capitals, straight on the panel; a rule with a diamond stands under the word where content follows (not where a picture or a padlock follows at once). MEASURED by the upright menus measurer: "No banner plate anywhere: titles are gold words on the panel, seal lapping the top edge 17 to 27 pt"; seals 49 to 63 pt.
    - A plate of its own. Where the head stands free of any panel over the field (`FUSION`, `EVOLUTION READY`, the chest's head, and the Level up on the iPad and the computer): an iron plate with four rivets, the seal lapping its top edge, the word in `display` by fit.
21. (Numbers as first written; G2R-13a point 18 moves the computer's seal to 112, the lap to 0.40, the small seal to 41, 42, 56, 78 and the plates.) Sizes (pt; computer px): the seal on a head 57, 43, 80, 97; on a small head (the Level up's on the upright phone, a prompt on the sideways phone) 41, 36, 46, 64 w. The plate of the second form 80, 62, 104, 172 high and up to 340, 305, 460, 742 wide, as wide as its word and its air ask. The crest is as wide as the word, give or take a tenth, never one fixed width.
22. The Level up on the upright phone is the small form, from its own painting (`UI58-3_m1 take 2`): seal 41, word `display2`, the counter on a gold-rimmed pill 24 pt high at the word's right with the pair centred, the divider about 200 pt wide. From the panel's top edge to the build strip the painting has 60 pt, and ours has 60 (correction 14).

### E. The header

23. (G2R-13a point 19: the seal above the word is the upright phone's form only; the wallet's numbers moved.) One form on the views painted with a header bar (Store, Land view, Codex, Stable, Upgrades), from `UI75-3_m1` and `UI71-3_m1`: an iron plate with corner rivets; Back as the arrow box at the left end (LR-K5 stands: the arrow alone, bold and gold); the title in gold capitals centred between the box and the right end; the seal with its sprigs above the word, astride the plate's top edge; a hairline rule with a diamond under the word; at the right end the wallet as a small riveted plate with the coin stack (rule WL stands). One row. Plate height 72, 52, 96 w, 128 w; the seal 30, 30, 40 w, 56 w; the wallet's plate 34, 34, 46 w, 64 w high with its figure in `number`. This replaces LR332 (6) L4 (title at the left, no crest).
24. The sideways phone takes the short form, which is also painted (Bestiary, World map, Stable): the seal at the word's left, the pair centred, no rule, 52 pt high. Why: a 72 pt header is a fifth of that screen's height.
25. The title fits by its steps (point 8); a title that fits at none takes a row of its own under the row, as now. G2R-11's 8 pt stands.
26. A header may span part of the width where a side panel beside it runs the full height (painted on the sideways phone, the iPad and the computer).
27. Views painted without a bar keep their own heads, and Part 2 gives each: Settings (a tall panel with a head of the first form), the Loadout and the Outfitter (Back, title and wallet over the painting), the World map (a Back plate and a title plate over the map), the Main menu and the Title.

### F. Cards, tiles, strips, section heads

28. The choice card (model `UI58-3_m1 take 2`, MEASURED: card 311.4 by 118.1 pt, picture tile 64.6 by 62.7, name 21.2 pt, stat lines 14.3 at a pitch of 14.8, rank line 13.6, foot line 11.9, pips 13.8 at a pitch of 19.1). Built as the library's form (d): the picture in its well at the left; the name in `name_l`, dark ink; the kind on a small pill under the name; the rank as large pips; the stat lines in `small` Bold in a column at the right after a hairline; one foot line in `fine` under a hairline; the badges riding the card's top edge, half above it. Target height on the upright phone 118 to 126 pt with three stat lines at 100% (the builder's 132 falls by point 10's pitch and the painted gaps). At a Text size where the badges are wider than the edge, they go back inside as a row over the name; that is no stop.
29. A picture tile (grids of the Codex, Store, Stable, Loadout, Outfitter): one thin rim, the picture to the rim less half of `S.pad_s`, no second frame inside. MEASURED on the Bestiary sheet: the painted cell is about 110 pt with the foe filling it; the composed cell shows the foe at about two thirds of that inside two frames. States: selected (gold rim and glow), focus (the ring), locked.
30. Locked things (re-rules LR243 (1), "drawn darkened", and G2R-2 point 5). A thing the player may know is drawn in full colour with the padlock at its foot; the lock line stands where LR243 (2) and (3) put it. A thing the plan keeps unknown (a foe not yet met) is its silhouette with the padlock, as painted. A light dim of the tile's ground is allowed; near-black is not. Why: darkened, the composed locked cards read nearly black and all alike, and the Store's whole use is to show what the player is working toward. Seen on the painting: the Stable's locked mounts stand in full colour with a padlock (`UI80-3_m4 take 2`), the Bestiary's unmet foes are silhouettes (`UI78-3_m1 take 2`). Competitors: Vampire Survivors "Characters that are locked have their selection icon entirely colored blue-gray" ([Vampire Survivors wiki, Character](https://vampire.survivors.wiki/w/Character)): a tint, not black; Survivor.io darkens locked avatars with a padlock over each (MEASURED on crops, `round7/reports/competitor_buttons_measurer/notes_controls.md`).
31. Pips where the rank is the thing read: 14, 14, 21, 30 at a pitch of 19, 19, 28, 40 (painted as gold diamonds; the kit's are on the redraw list).
32. The build strip is the library's form (e): two rows of six, slots 42, 36, 50, 72, the ranks held as pips inside each slot at its foot (on the two phones one row of twelve: corrections 14 and 15). On the Level up it stands on the Level up panel itself, with no panel of its own (as painted).
33. Section heads, two forms, both painted: `pill`, a cream word in mixed case on an iron pill with two rivets that sits on the top rail of its own box (the Store's `Found weapons`, the Codex's `Evolved Forms`, the Resume panel's `Weapons`, the results' `Damage by weapon`); `rules`, gold capitals centred between two short pointed rules, for a head inside a panel's flow (the Land view's `FEATURED EVENT` and `BOSSES`, the Loadout's `RIDER`, `MOUNT`, `STARTER`, the Stable's `MUTATION PREVIEW`). Both in `section`; the pill 24, 22, 40, 47 high. The gold strip with dark ink (`GOLD` on Victory) is kept for the one strongest head of a screen.

### G. Over play, and behind a prompt

34. The dim layer has no blur anywhere (re-rules LR-K2 (4): "black 60% with 3 pt blur"). Seen on the painted Buy and locked-mount prompts: the view behind is darkened and sharp. Behind a prompt or a panel over a menu: black 60%. Over live play (Level up, Chest, Evolve, Pause): black 75%, the painted strength (correction 16; the first text said lighter, working 45%, before the measure). Competitors, MEASURED on their store pictures (`competitor_buttons_measurer/`): Survivor.io dims without blur; Vampire Survivors does not even dim the field behind its chest. A blur of the live field also costs a phone a second pass over every pixel of every frame, for nothing the player reads.
35. Under a run panel the HUD's readouts (level, health, clock, gold, kills, slots) are drawn above the dim layer at full strength, on every shape, as painted and as both competitors do. The Pause box lies under the dim: it does nothing there (exact rules I4).
36. The Level up tools follow the painting (re-rules LR240 (9), LR313 (4) and `SCREENS-run.md` line 1265): Reroll, Hold and Banish are gold while a charge is left; Skip is iron; a tool with no charge left is the dashed dark plate. Why: the colour carries the rule the lesson line teaches word for word ("Reroll, Banish and Hold use charges. Skip is free."), and on this panel the cards are the choice, so gold is free to mean "this spends a charge". Four tools in a row fall to two rows of two before they fall to four rows. Competitors: the tools' colours are UNKNOWN ([Vampire Survivors Wiki, Level up](https://vampire.survivors.wiki/w/Level_up) names Reroll, Skip and Banish and shows no colours).
37. The sideways Level up keeps LR9's three wide rows beside a tool rail at the right, the helper lines whole, one band over them for the title, the counter and the strip. F against the painted tool row under the rows (60 pt short at the floors).

### H. Small points held for this stamp (they were to be G2R-12)

38. G2R-6 is signed off on the upright phone and the computer, but for the `reveal` banner, which this ruling's head replaces.
39. Every row on `plate.row` keeps `max(S.pad, row_in(S))` at its sides and `row_in(S)` over and under, so a results row and a settings row stand alike on one kit.
40. Accepted as built: the seal as a piece of its own; a cap laid on the half point grid; a pair's default (Cancel at the left, the action at the right).
41. No last word alone on the last line of a centred paragraph: the breaker brings a second word down with it.
42. G2R-8's bar change and G2R-11 go live with this stamp.
43. The panel frame's slice goes from 25 to about 29 pt (the comparer's measure; the frame itself is the painting's).

### I. The kit

44. The pieces the comparer finds of another shape or plainer than the painting are painted again by the reference chat, each from one named crop: first the card frames, the crest, and the small plates (tabs, chips, badges, pills, rows, wells, slots: painted with gold rims, cut corners and end rivets), then the rest of its list. The lead sends that order once, after opening the comparer's sheets. No writer waits for a piece: the nearest stands in.

### J. The order of work

45. The library builder makes forms (a) to (f) of `LOOK-FORMS.md` live with this part's tables and points, with the `styles.json` change, the header, the planners (`card_h`, `card_words_h`, `choice_fit`) and points 38 to 43: one pass, one count over every module at the three Text sizes, one stamp, one line of mail to every writer. Its count's stops are listed by screen for the lead.
46. The Level up is the model. Its writer rebuilds it first, the upright phone before the other shapes; the lead opens its sheet beside the painting; what it teaches goes into G2R-13a before the other families render.
47. Meanwhile every other writer rewrites its module to this part and to its family's answers in Part 2, without pictures. Then the families render in this order: prompts and panels; results; menus; the HUD and the boss; lessons and notices.
48. Pictures for the look are made at Text size 100% on the four shapes. 125% and 150% are proved by the counts; a picture is made there only where a cure changed the arrangement.

Why, in one paragraph: the painted screens are what Brandon chose and what the gate measures against, and they are also the better design: they give the head its seal, the name its weight, the picture its room, and they keep one voice. The composed screens were laid from numbers the plan gave where it gave them and from guesses where it did not, and the guesses were small and plain. The cure is to take the guess out: one table read from the paintings, one set of parts built to them, and a sheet beside the painting as the proof.

Vampire Survivors and Survivor.io: named at points 12, 30, 34, 35 and 36. For sizes and trim they are no guide: this is the look of this game's own kit.

### G2R-13 Part 1, corrections (10:27 PM MT, Mon Nov 30, 2026; made in place above, listed here so a reader of the first text sees what moved)

Asked by the library builder's first mail (10:21 PM by its clock). PROPOSAL of the lead.

1. Table 13, the sideways phone. `second`, `danger`, `warn`, `tool`, `tab` and `dock` are 52 pt high, not 48, and `main` is 52 / 30. My first table took the painted sideways plates, and those are under a STATED ruling it did not name: LR223 (3), "secondary (iron) button 52 pt high; tab 52 pt high", and its head note, "a tab is 52 pt high on every touch shape"; LR240 (9) for the tools. LR223 (5) is why: the sideways screens as painted "are the computer layout shrunk to 393 pt of height", so their plate heights are the one thing of theirs that is not a guide. Words: `second` 28, `tool` 22, `tab` 18, `dock` 18, as on the upright phone. `rules.json` keeps its 52.
2. Table 7. `label` is 20 on both phones (it read 20 and 18). Point 9 now says what differs between the phones: the heads, and a word on a plate, which follows its plate (the sideways `main` 30 on 52, `hero` 38 on 56, `chip` 16 on 36). If the wide measurer's summary shows the painted sideways row labels clearly under 20, G2R-13a says so with its letter.
3. Point 21, the crest's width. The kit's crest is one piece (1628 by 429), so its width follows the seal's size: about 235 pt at seal 57, about 169 at seal 41. That is built, and a short word under a wider crest is noted K. The seal and the sprigs as pieces of their own go on the redraw order, so the sprigs can reach to the word's ends.
4. Table 7 on the iPad and the computer: `title` (48, 72) above `display2` (44, 56) is as measured and both `title` cells are working numbers; built as named values, looked at again in G2R-13a.
5. Tab labels (`rules.json`): the ladder is 18, then 15 on the phones (point 14's floor), the side room from 16 pt down to `S.pad_s` before the first step (point 17). The old ladder of 15, 14, 13 goes. The lint line "under 12 pt the face is Noto Sans" goes with point 6.
6. Point 41 (no lone last word) and point 11's cap on growth need the tool and `dk/measure.py` to agree line for line. They may land after the stamp; they do not hold it. Until the cap is in, a role grows as the tool multiplies it and the count says which screens stop only for that.
7. The stamp may come in two. First what the Level up needs (the type, the phones' tables, the small head, the card, the strip, the tools, the dim layer), so its writer can build the model against the builder's own copy before the whole count; then the rest with the count over every module. One line of mail to every writer still comes only with the second.
8. Point 8, the head's steps (asked by the evolve writer, 10:22 PM; my first text named four steps and then sent a head "under the third" to two lines). It now reads: `display` has four steps on one line: 1.0, 0.87, 0.74, 0.65. A head of three words or more, or one that holds at none of the four, is not a `display` head: it is set in `display2` by its steps (1.0, 0.87, 0.75), on one line; if it holds at none of those it takes two lines in `display2` at the largest step that holds. The heads of one screen's moments share one size, the smallest any of them needs, so a head does not change its size as the screen moves on. On a plate of its own the word's room is from rivet to rivet less half of `S.pad_s` at each end, as a button's (point 15). A plate that carries two lines is taller by the second line's pitch. MEASURED by the evolve writer: on the upright phone `EVOLUTION READY` holds on one line only at 30 and `CHOOSE ONE CHANGE` at none of the four; the painting sets all three of that screen's titles on one line at about 27 to 29 pt, which is `display2`'s second step.
9. Tabs of the Codex on the upright phone (asked by the codex writer, 10:23 PM): the three tabs are as wide as their words ask, at 15 pt, in one row. This is point 16's rule (equal widths only where that costs one step or less) and it re-rules M67 (LR444) on its 13 pt. MEASURED by the writer: `ACHIEVEMENTS` at 15.3 pt is 125 pt wide and does not fit an equal third of 115; as wide as each word asks, the three fit with 10.6 pt at each side.
10. (G2R-13a point 4 makes `name` 16 on the phones, so the second size named below goes; the rest stands.) A name in a grid (asked by the loadout writer, 10:23 PM). LR316 stands and is named here: "Set a look's name at 16 pt on up to two lines ... text does not shrink to a cell". `name` is 18 on the phones where the grid's cell holds its longest word that cannot break; where it does not, every name of that grid is 16, Bold, on up to two lines. One size for one grid; no name is shrunk to its own cell. The Outfitter's two columns on the upright phone are the case: MEASURED by the writer, `Dragonslayer` is 114.9 pt at 18 in about 104.5 pt of room.
11. Point 11's last sentence (asked by the chest writer, 10:24 PM). RULINGS-3 T1 point 3 stands and is named here: "A screen that offers a choice (level up, chest, a prompt) shows every choice without scrolling at every text size on every shape. To make room the layout gives up, in order, spare padding down to 8 pt, then the card picture down to 48 pt. If it still misses, the writer reports it; type is not shrunk." So: a screen that misses at 125% or 150% takes G2R-5's cures; a screen that offers a choice then takes T1's order and never scrolls, and a miss that is left is reported to the lead; only a screen that offers no choice scrolls.

### G2R-13 Part 1, corrections, second list (10:36 PM MT, Mon Nov 30, 2026)

Asked by the Store writer and the Level up writer (10:26 PM by their clocks) and by the upright run measurer's summary (`round7/look_measurer_upright_run/SUMMARY.md`). PROPOSAL of the lead. Points 12 to 16 continue the first list's numbers.

12. Point 8's last sentence falls ("A name inside a title keeps its own case"). LR331 (5) TT5 with LR327 stands and is named here: the key is `menu.upgrades.buy_title` = `BUY {item_caps}?`, the blank in capitals. The painting's `BUY Pyre Nova?` differs under R. Why the ruling stands: a title is one line of capitals on every other prompt, and a name in mixed case inside it reads as a second voice.
13. Tabs, one rule for a set (amends point 17, correction 5 and correction 9; LR244 (2) stands as the last cure and is named here: "on one or two lines inside the 52 pt tab"). In order, the first that holds:
    - (a) equal widths, every label on one line at the kind's size (18; iPad 26; computer 35 px);
    - (b) widths as the words ask at that size, the side room from 16 pt down to `S.pad_s`, each row filling the width; in a grid of rows the columns line up, each as wide as its widest word asks;
    - (c) the same at the floor (15; iPad 18; computer 21 px);
    - (d) last, a label on two lines at the floor inside the plate.
    Rows (added 10:41 PM MT, asked by the tab row helper): a set takes more rows before its letters step down. The writer names the most rows its view allows; the set takes the fewest rows that hold every label on one line at the kind's size by (a) or (b), and goes to the floor (c) only when the most rows allowed do not hold it. MEASURED by the helper: the computer Outfitter's five tabs hold in three over two at 35 px and only at 21 px in one row; they take the two rows. And the computer's floor for a word on a button or a tab is 26 px, not point 14's 21 (G2R-13a point 6: nothing on the computer under 26 px).
    A set has one size: every tab of a set, in every row, stands at the size the set's hardest label needs (this replaces "rows differ by one step at most"). Why: tabs are read as one list, and a second row in smaller letters reads as a lesser kind of tab. MEASURED by the Store writer: on the upright phone `CARD FRAMES` is 110.3 pt and `HORSE CLOTH` 108.3 at 15 in 99 pt of an equal third, so (a) fails and the Store takes (c): two rows of three, columns by their widest word, all six at 15, one line (my sum from its widths: about 355 of 361). The sideways Store takes (b), six in one row at 18 (708 of 734); the iPad (b) at 26 (950 of 976). The painted iPad and sideways Store set those two labels on two lines in equal tabs: R, one line where it holds. The upright Codex stays as correction 9 has it (it is (c)). Settings: (b) or (c) in its grid of two rows of three.
14. The Level up on the upright phone, the model (asked by its writer; MEASURED by me on `UI58-3_m1 take 2` and `m3 take 2` with a 10 pt grid, `/tmp/lead_view/look5/`). The painting has no top inset: its HUD begins 5 pt from the top and its panel runs from 127 to 808. Ours begins at 60. And Vollkorn Bold is wider than the painted lettering: `Knight's Lance` is 148.5 pt at 21 and `Couched damage +10%` 152.1 at 14 (the painter drew that line smaller than its neighbours to make it fit, which our rules forbid). So the painted arrangement cannot be built whole; this is what stands, each line with its letter.
    - (a) The panel is the page's width (361; painted 335: F, the wider words) and runs to the box's foot (818). Its top edge stands the seal's lap plus 4 pt under the foot of the HUD's level row (about y 122 to 126 once the HUD is rebuilt to the painting). While the panel is open the HUD's kills pill, its two slot rows and, in a lord's fight, the boss's plate and bar are not drawn on the upright phone: the panel lies there. The experience bar, the level row (level, health, clock, gold) stay above the dim at full strength (point 35), the Pause box under it. F: the design box takes 55 pt the painting does not have. Why these go and not the cards: the panel's strip shows the slots, and nearer the cards; kills are not used in the choice.
    - (b) One height for every hand: the panel does not hug its cards. The tools stand at the panel's foot and never move from hand to hand (a thumb learns where Reroll is). The cards hug their words, as painted (118, 111 and 89 on the model). Spare room is shared by the four gaps (strip to card, card to card, card to tools) up to 16 pt each; what is left lies over the tools.
    - (c) The head: the small form, 60 pt from the panel's top edge to the strip, as painted (point 22's "up to 72" falls).
    - (d) The strip: one row of twelve, six weapons, a hairline, six relics, the slots as wide as the row gives (about 24 pt), the ranks as pips at each slot's foot, no pill heads (they are painted at 10 to 11 pt, under the floor). Painted so on `UI58-3_m3 take 2`. F against the model's two rows of six at 42: MEASURED on my count at the table's sizes the two rows miss by about 30 pt on a common hand. One form for every hand; the strip does not change between hands.
    - (e) The card on the upright phone, form (d) with the name across (F: a name and a stat line must each stand on one line at their size). The picture in its well at the left (64 pt). At its right, first line: the name in `name_l` on one line across the whole room, the material or element pill at that line's right end (painted so on `m3 take 2`: `Greatsword` with `Steel`). Under the name, two columns: at the left `Rank 4 to 5` in `small` over the pips (14 at a pitch of 19; this column is as wide as the five pips, about 90 pt); a hairline; at the right the stat lines in `small` Bold at a pitch of 1.1, each on one line (the column is about 154 pt at the page's width; a line that still does not hold wraps, it is never set smaller). One foot line in `fine` under a hairline. The badges ride the top edge, half above it. My count: about 130 pt with four stat lines, 114 with three, 108 with two or fewer (the well's height then rules). The same form on every card of every hand: a card does not change its build with the length of its name.
    - (f) The card's inset: the words stand 2 pt inside the frame's band at the top and the foot and 4 pt at the sides (with the kit's band of about 6 pt: 8 and 10), not the library's 14. The band itself (dark iron-bronze, square) differs from the painted bright gold bevel with cut corners: K, first on the redraw order; the kit's frame stands in and the layout says `STAND-IN`. No drawn line in its place.
    - (g) The tools: two rows of two at 52 (LR240 (9); painted 46 to 50, under or at the touch floor), the helper lines whole under each in `small`, as the table has them (MEASURED painted at 13 to 15.7 pt on the three takes).
    - (h) My count for the model hand at 100%: head 60, strip 30, gaps 42, cards 130 + 130 + 108, tools 176, foot 10: about 686 of about 694. A hand of three four-line cards is over by about 15 and takes the spare padding first. What gives way at a larger Text size or on a tall hand, in order (this is RULINGS-3 T1 point 3's order with two steps added after it; type is not shrunk): spare padding down to 8 pt; the pictures down to 48 pt; then the helper lines under the tools are not drawn (the lesson has taught them, and the focused tool's line is read out for a screen reader); then the strip is not drawn. A miss after that is reported to the lead with its numbers.
15. The Level up writer's other questions (`out/level_up/look/OPEN.md`): 2, the sideways band: yes, one band about 40 pt high with the seal at the word's left, the word in `display2`, the counter pill, the strip as one row of twelve, no pill heads. 3, the iPad and the computer: the head is the small plate as painted (seal 46 and 64, the word in `display2`, the counter pill at its right end) and the strip stands in an iron panel of its own under the plate, as painted on both sheets (point 32's "no panel of its own" is for the phones, where a panel or a band holds it). 4, the pick step: the prompt alone in the head's place, mixed case, by point 8's steps, no counter pill while the step is open; the seal and the divider stay. 5, the tools' ladders: the cap to the seat first, then the word down to 0.72, the icons off only after that, one answer for the four tools of a shape. 6, the hand of two Supplies cards: the two share the three cards' room, the well at 1.5 times, the name in `head`, the line in `body`, as painted on `UI58` m4. 7, the Banish prompt: its own layer over the hand at black 45%, the prompt centred on the cards' block and as wide as it on the upright phone. The painting shows no layer there: R, a hand that cannot be tapped must not look live; 45% and not 60 so the card being banished is still read.
16. The dim over live play is black 75%, not the working 45% (point 34). MEASURED by the upright run measurer on twelve pictures: the field under a run panel stands at 0.16 to 0.35 of the open field, median 0.25, sharp (the model sheet 67%, most of the others 72 to 77%). It is right as well as painted: on the wide shapes the head, the cards and the tools stand free on the field, and a busy field at half strength would fight them. Pause takes the same; no upright Pause is painted (UNKNOWN). Behind a prompt over a menu the 60% stands.

## G2R-13a. The numbers of Part 1 against the measurers' summaries (10:40 PM MT, Mon Nov 30, 2026; a later row than LR472, numbered in the next pass)

Asked by Part 1 itself (its `w` marks) and by the four summaries: `round7/look_measurer_upright_menus/SUMMARY.md`, `look_measurer_upright_run/SUMMARY.md`, `look_measurer_wide_phone_ipad/SUMMARY.md` (its table "Part 1 against the paintings"), `look_measurer_computer/SUMMARY.md`. PROPOSAL of the lead. It changes numbers, and one arrangement the numbers showed (the header's seal). How a cell was judged: every measurer says the paintings do not agree among themselves, so a cell moves only where the painted cluster stands clearly off it and no STATED ruling or floor holds it. Every cell not named here stands, and its `w` mark goes: it is no longer a working number.

Table 7, the type:

1. `display`: iPad 60 (was 64; MEASURED 55 to 61 on five of seven heads, 71 and 78 on two; 64 stood in the gap). Computer 82 (was 77; MEASURED 80 to 85 on three, median 82).
2. `display2` on the sideways phone: 32, steps 32, 28, 24 (was 26). MEASURED: the painted sideways prompts stand at 33 to 34 (`RESUME RUN`, the Buy prompt), the upright's size; the words on a title plate at 23 to 24 are its third step. One device turned in the hand.
3. `title`: iPad 52 (was 48 w; MEASURED 51, 52.5, 57.5 on the three full-width headers). Computer 72 stands (MEASURED 65 on three sheets, 79 to 86 on three).
4. `name`: 16 on both phones (was 18), 22 on the iPad (was 26), 42 on the computer. MEASURED: names under or on a tile 12.4 to 17 on the upright menus, median 15.8 inside a run, 15 on the sideways phone, 21.4 on the iPad. This is LR316's size ("Set a look's name at 16 pt on up to two lines"), so correction 10's second size goes: there is one `name`, on up to two lines, and no name is shrunk to its cell. It is also the name on a ribbon or a small plate inside a run (the chest's ribbons, the boss's name on the HUD, a slot's name on the Resume panel).
5. `name_l` on the computer: 42 (was 46; MEASURED 40 and 42.5 on the Level up).
6. `body` on the computer: 30 (was 28; MEASURED 30 to 36, median 32). `fine` on the computer: 26 (was 22). MEASURED: foot lines 27, a badge's word 29 to 31; and it is the size asked for a screen read from a couch, "Console: Font size should equal or exceed 26 px at 1080p" ([Xbox Accessibility Guideline 101](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101)). On the computer nothing is set under 26 px.
7. A prompt's lines are `body` in Bold, not `label` (16, 16, 20, 30). MEASURED: 14.7 to 16.4 on the run's prompts, 14.8 to 18.9 on the menus' (Buy, Refund, Abandon). `label` stays the label of a row (MEASURED: a Settings row's label 23 on the sideways phone, 28 on the iPad).
8. A name on an offer card (Evolution ready, Choose one change) and on the hand of two Supplies cards is `head` (MEASURED 24.6 to 30.8). The word on the gold strip (the one strongest head of a screen, `GOLD` on Victory) is `head` on a strip 36 pt high (MEASURED 21.9 to 25.6 on 35 to 37).
9. A head on a plate of its own on the upright phone starts at `display`'s second step, 40 (MEASURED: `FUSION` 37.3 on a plate 85 by 295; the bare heads 42.5 to 47.8).

Table 13, the buttons (plate / word):

10. `hero`: iPad 88 / 50 (MEASURED 81 to 93 / 44 to 54). Computer 140 / 90 (MEASURED `START` 138 / 94). The Title's own `hero` has no painting on the iPad or the computer (UNKNOWN); its cells stand as laid values and the sheet says `no reference`.
11. `second` on the computer: 90 / 45 (was 96; MEASURED median 87 / 44.5).
12. `second2`: sideways 60 (MEASURED 58 and 60), iPad 84 (MEASURED 83.1 with one helper line), computer 118 (MEASURED 117, word 49, second line 29). The upright's 72 stands.
13. `small`: iPad 48 / 24 (was 56 / 26; painted 40 / 24, raised to the iPad's touch floor: F). Computer 72 / 34 (none painted: UNKNOWN; laid between `chip` and `tool`).
14. `dock` on the iPad: 80 / 28 (MEASURED 80.3 to 81.3 / 29).
15. `tab`: iPad 64 / 26 (MEASURED median 65.8 / 26.2). Computer 75 / 38 (MEASURED 75 / 39).
16. `chip`: sideways 40 / 18, as on the upright phone (was 36 / 16; MEASURED 39.7 to 40.4 / 19 to 21). iPad 52 / 26 (MEASURED 50.5 to 56 on one picture). Computer 52 / 28 (was 60 / 30; MEASURED 38 to 54.5, median 45, words 25.5 to 30.6).
17. The Back box: iPad 56 (MEASURED 52 to 55 on three, 69 and 73), the gear 64. Computer 76.

The heads, the header and the small parts:

18. Point 21. The seal on a head on the computer: 112 (was 97; MEASURED 106 to 124). On the upright phone the seal on a plate of its own is 51 (MEASURED 50.3 to 51.2); on a panel 57 stands. The lap is 0.40 of the seal's height on every shape (was 0.35; MEASURED medians 0.39 on the upright phone, 0.45 on the computer). The small head's seal: 41, 42, 56, 78 (was 41, 36, 46, 64 w). The plate of the second form: sideways 64 high (MEASURED 67 on the two one-word plates), iPad 104 and up to 500 wide (MEASURED 404 to 502), computer 140 high and up to 800 wide (was 172; MEASURED 136 by 792; 172 was seen on no sheet).
19. Point 23, the header's seal. It stands above the word, astride the plate's top edge, only on the upright phone (30). On the sideways phone, the iPad and the computer it stands at the word's left inside the bar, the pair centred: 42, 62 and 100 high (MEASURED: sideways median 41.5; iPad 53 to 69 beside the word on four of five; computer 90 to 104.5, at the word's left on four of six). The plate's heights stand: 72, 52, 96, 128. The wallet: plate 34, 34, 52, 78 with its figure at 18, 18, 30, 46 (MEASURED: upright digits 17.2 on a plate of 35; iPad 34 on 51; computer 48 on 78). The sideways wallet keeps the upright's size: one device.
20. Point 31, pips on the computer: 30 at a pitch of 40 (MEASURED 30.7 at 43 and at 38).
21. Point 32, slots: computer 72 (was 60 w; MEASURED 73 and 74 high). On the sideways phone the strip is one row of twelve in the band (correction 15), as large as the band gives.
22. Point 33, the section pill's word on the computer: 32 (MEASURED 31 to 32 on pills 41 and 47 high); the `rules` form keeps 39.

What stands against a measure, with its letter: the phones' `main` 56 and 52, `second` 52, `tool` 52, `tab` 52 and `dock` (R: LR223, LR240; the paintings have in-run mains at 46 to 48 and tools at 46 to 49 on the upright phone and lower plates still on the sideways phone); `label`, `body`, `small` on the sideways phone (F and point 9: the painted sideways lines stand 2 to 3 pt under the upright's and 21 sampled words under the floor); `number_l` (the painted totals are 3 to 6 under on the wide shapes; one size with the upright's); iPad `head` 40 (it stands between two painted clusters, 24 to 31 and 43 to 46).

### G2R-13 Part 1, corrections, third list (11:23 PM MT, Mon Nov 30, 2026)

Asked by the library builder (11:08 PM by its clock), the compose tool builder (10:43 and 11:15 PM), the text tools builder (11:13 and 11:21 PM), the tab row helper (10:47 PM), the tile form helper (10:45 PM) and the Level up writer (10:26 and 11:01 PM; `out/level_up/look/COUNT-14.md`). PROPOSAL of the lead. Points 17 to 20 continue the lists' numbers.

17. The library's and the tools' open numbers.
    - (a) The iPad's setting row is 62 pt high in the library (`row_h`), and `label` stays 26. MEASURED by the wide measurer on `UI69-2_m6`: the focused row's plate is 61.4 high and the warning strip 63.0, the label's capitals 20.2. `rules.json` keeps its 52 as the floor ("this size or more"). B.
    - (b) Point 11's cap is `body`'s own gain on the shape. `body` is 30 on the computer since G2R-13a, so the cap there is 7.5 and 15 px (7 and 14 were `body` 28's).
    - (c) A stepper and a head's counter pill grow with their number at a larger Text size; the minus and plus boxes keep their size.
    - (d) These stand as the builder proposed them, as named values: `second2`'s word at `second`'s size, its helper line in `fine`; `title_plate_s_h` 56, 56, 76, 96; `gold_strip_h` 36, 36, 60, 82 (1.5 times `head`); `badge_h` 36 on the computer; `card_well` 64, 56, 88, 104 (on the phones the Level up takes point 20's); no rule under the header's word where the seal stands at its left (sideways phone, iPad, computer); a prompt, and a panel by `chrome.panel_width`, is at least as wide as lets its head stand at full `display2` on two lines (a width Part 2 names for a prompt stands over it where it is wider); the `tall` choice card with the well at the left.
    - (e) The HUD on the computer: 26 px is the floor there too (G2R-13a point 6). `hud` 25, `hud_name` 22 and `hud_tag` 18 go to 26, and the HUD writer lays its plates to them. A tag that does not hold in its slot at 26 is solved by its form (a wider tag riding the slot's foot, or the slot's own lit state), not by its size: the HUD writer's, in its family's answers. F.
    - (f) The lint (text tools builder's four): it honours N17's fills (`9`, `9,999`) before the text file carries them; a tab's word over its kind's size (a taller plate, point 14) is a LOOK line, not a MISS; after the stamp `fit-all` takes a tab key's room from the layout that draws it; point 41 is done by a no-break space, so the browser and the measure break alike.
    - (g) The tool: `"dim": "panel"` is black 45% (correction 15's Banish layer). The cap's seat is on the gold tool face as on the iron: a tool is gold while it holds a charge (point 36), and its cap needs the seat on both. The computer's `text_min` and `label_min` of 26 px stand.
18. Tabs, the rows a writer does not name: one. A second row of tabs moves everything under it, so it is the view's own decision and the writer names it (correction 13: "The writer names the most rows its view allows"). Named so far: the upright Store two rows; Settings its grid of two rows of three; the Outfitter two rows on every shape (painted three over two on `UI74-3_m1 take 2`, opened by me; no other shape of it is painted on this machine, so the others take the upright's arrangement where one row does not hold at the kind's size, point 5); the upright Codex one row.
19. Picture tiles (points 29 and 30), the tile helper's open numbers.
    - (a) The name's place is the writer's, read from its painting, one for the whole grid: under the picture inside the rim, or at the picture's right on a wide tile (the Outfitter's, painted so on `UI74-3_m1 take 2`). The library does not guess it.
    - (b) The padlock stands at the foot's centre on every tile: STATED by the helper from the look sheets, painted so on the Stable and the Loadout, two of the three grids; the Bestiary's corner differs under point 3 (one design). Its height is 0.18 of the tile's short side and never under 12 pt, as the helper read it.
    - (c) The light dim of a locked tile's ground is black 25%, on the ground only, never on the picture; off unless the writer's painting shows it.
    - (d) With words inside the rim the picture keeps half or more of the room inside the rim; else the grid gives up a column. As proposed.
20. The Level up on the two phones, settled. It replaces correction 14 (e), (g) and (h), point 37, and correction 15's answer 2; the rest of corrections 14 and 15 stands (the panel and the HUD under it, one height and the tools' place, the head, the strip as one row of twelve, the inset rule, answers 3 to 7).
    MEASURED by me between 11:00 and 11:23 PM MT, on `UI58-3_m1 take 2` and `UI58-4_m1` with a 10 pt grid (`/tmp/lead_view/look5/`, `look6/`), on the 71 weapon rank rows of `GAME-PLAN-text.md` (`/tmp/lead_view/statlines.json`) and with Vollkorn Bold's own widths:
    - The painted upright card is three columns: the well; the name over its pill, the rank words and the pips; a hairline; the stat lines in a column 101 pt wide. The painter drew long words narrower than a letter of that height is: `Knight's Lance` stands about 108 pt wide where Vollkorn Bold at 21 is 145.6. The plan's stat lines at 14 Bold run to 167.2 pt (`Couched hits now Smite`; then 160.8, 155.9, 153.4, 144.7, 143.3). The painted columns hold the painted words only.
    - Stat lines per card over the 71 rows: one line 21 rows, two 32, three 13, four 3 (the Greatsword's ranks 3 and 5, the Knight's Lance's rank 5), five 2 (the Knight's Lance's ranks 3 and 4). The heaviest hand the rules can deal is five, four and three lines.
    - The kit's card frames have bands of 8.6 to 22.3 pt (the library's `band_pt`: `card.frame.default` 11.7, the six bought frames 15.4 to 17.8). The painted band is about 5.
    Ruled:
    - (a) The band. On the phones every Card Frame, the default and each bought one, is drawn with a band of 6 pt (the element's `slice_pt`, scaled so the band the eye sees is 6); the words stand 2 pt inside it at the top and the foot and 4 at the sides. iPad 8 pt, computer 12 px: working numbers until their sheets are opened. Why: LR8 lets any card wear any frame, so a frame must never change a card's size or a hand's fit; a cosmetic changes the look, not the layout. The redraw order asks every frame painted to that band. This amends correction 14 (f)'s numbers only (it took the kit's band for about 6).
    - (b) The card on the upright phone has two columns, with a hairline between them. Left, 78 pt wide: the picture in its well (64); under it `Rank 4 to 5` in `small` Bold; under that the five pips (14 at a pitch of 16). Right, the rest (about 217 pt): the name in `name_l` on one line with the kind's pill at that line's right end; under it the stat lines in `small` Bold at a pitch of 1.1, each on one line; under a hairline the foot line or lines in `fine`. A name that does not hold on one line takes two (LR316's rule for a name), the pill at the end of its last line; a stat line that still does not hold wraps and is never set smaller. The badges ride the top edge. One form for every card of every hand. F against the painted three columns: at the table's sizes a name and a stat line each stand on one line only in a column of about 217 pt, and this is the arrangement that gives both that width inside the painted height. My count of the heights (band 6, well 64): 118.4 for a card of up to three stat lines and one foot line (the left column rules; painted 114 and 111), 123.6 with four, 139.0 with five; a second foot line adds 13.6.
    - (c) The tools: two rows of two at 52 (LR240 (9)) at the panel's foot, never moving. Their helper lines stand whole under each in `fine` Bold on two lines, not `small`. MEASURED: at 14 they take three lines in a half of 157.5 pt and 47 pt more of the panel; 12 is their painted size on the model take and the room the text file gives them (`340/11/2`). Exact rules C6 stands: "Use visible helper copy".
    - (d) What fits at 100% on the upright phone (my count on the writer's formula; the writer's own count rules): the room for the three cards is 366 pt with the strip and the helper lines, 428 without the helper lines, 454 without both. Three cards of up to three lines take 355. The heaviest hand (five, four, three) takes 381, and 422 if every card has a second foot line.
    - (e) What gives way on a hand that does not fit, in order (RULINGS-3 T1 point 3's two steps, then two more; type is not shrunk; the head, the strip's place and the tools never move): spare padding down to 8 pt; the pictures down to 48 pt; the helper lines under the tools are not drawn for that hand; the strip is not drawn for that hand. By my count no hand at 100% goes past the third step, and a hand of three cards with one foot line each takes none.
    - (f) Past that order (Text size 125% and 150%, by the writer's count of the heaviest legal hand on that shape at that size): the hand is shown one open. Every choice stays on the screen with its picture, name, kind pill, rank words, pips and badges. The choice in focus also shows its stat lines and foot lines; the others show none. The first choice is open when the hand arrives. A tap on a closed choice opens it; a tap on the open one takes it (in the pick step: picks it); with a controller or keys, moving the focus opens and confirm takes. Whether a shape at a Text size is one open is fixed by the count for that shape and size, never by the hand: a player's tap means one thing on one device. Why: LR321 (3) stands (every choice shown, nothing scrolls, type is not shrunk), and [Apple's Typography page](https://developer.apple.com/design/human-interface-guidelines/typography) says what to do when the larger size does not fit: "Prioritize important content when responding to text-size changes" and "Avoid truncating text in scrollable regions unless people can open a separate view to read the rest of the content." A closed choice still shows what it is and what rank it brings. Vampire Survivors and Survivor.io: UNKNOWN, not looked for (neither has a text size setting that I have read of). This is a new rule of play; its text for `SCREENS-run.md` is written with Part 2's rows, and it goes to Brandon in the summary as a decision made for him.
    - (g) The sideways phone. No band. A rail at the right, as narrow as its head and its widest tool ask (my count 165 to 199 pt): at its top `LEVEL UP` in `display2` at the step that holds on one line, the small seal at the word's left where the rail holds it, the counter pill under the word; under them the four tools stacked at 52. The rows take the rest of the width (about 557 pt): the picture in its well (64) | the name in `name_l` with the pill at its line's right end, the foot line or lines under it | the rank words over the pips, a column 78 wide | a hairline | the stat lines in a column of about 168 pt, each on one line. The band of (a); the badges riding. My count: a row of up to three lines 64 to 70 pt high, four lines 77.6, five 93; hands of 232 (light), 255 (the model) and 282 (the heaviest) in 309. The strip stands as one row of twelve over the rows, the slots as large as the row gives; the order of (e) holds here without its third step. Helper lines are not drawn on the sideways phone. F: four tools of 52 with two lines under each are 316 pt in 309; and in a row under the cards, as painted, the tools with their lines and three rows at the floors are over by about 60 pt (point 37's count). The lesson's line teaches the tools; each tool's helper is read out for a screen reader. The painted five columns, banner and strip panel differ under F.

### G2R-13 Part 1, corrections, fourth list (11:43 PM MT, Mon Nov 30, 2026)

Asked by the tile form helper (11:33 PM by its clock) and the Level up writer (11:34 and 11:39 PM; `out/level_up/look/COUNT-14.md`, "Point 20 counted"). PROPOSAL of the lead. Points 21 and 22 continue the lists' numbers.

21. Picture tiles, the wide tile.
    - (a) The wide tile is the picture tile's own piece at another size: `well.art`. The redraw order asks that piece as a nine-slice (its entry 1.13), and the painted nine-slice will serve the square tile and the wide tile alike. Until it lands the helper's STAND-IN stands: rim and ground drawn by code in the colours MEASURED on `well.art`, with the corners cut as `UI74-3_m1 take 2` paints them. Seen by me at the painting's own size: one thin pale steel line with a dark outer edge, corners cut about 3 pt, a gold line of about 2 pt on the chosen tile. `card.frame.dark` is not used for a tile: it is a card's frame (a band with a gold inner line), and a tile laid in it would be a second look for one control.
    - (b) 19 (d) is for words under the picture. On a wide tile the picture is a square as high as the tile inside its rim, at the tile's leading edge (the bust runs to the rim, as painted); the words take the rest and are centred in it.
    - (c) The Outfitter's grid on the upright phone is two columns of wide tiles, not the painted three. F: `Dragonslayer` (`GAME-PLAN-catalogue.md` line 52) is one word of over 102 pt at `name` 16 and the painted room is 39 to 55 pt (the helper's measure); the painter drew only names of two short words and set them at about 15 pt (my read on the painting: capitals about 9.9 pt high). A name stands on up to two lines (N10). The tile is as high as its words and never under the floor of a thing that is tapped (`row_min`). The picture gains by it. On the other shapes the grid takes as many columns as hold the longest name of its list by the same test.
    - (d) The stud at the top centre of each painted tile (gold on the first row, grey on the others): what it tells is UNKNOWN, so it is not drawn. Owned, worn and locked are told by 19 (b) and (c), the chosen rim and the `Equipped` word.
    - (e) The glow and the focus ring on the code-drawn rim are judged by me on the Outfitter's model sheet.
    - (f) For the library builder: the lint's number for a thing that is tapped is `row_min` (52 on the iPad), not the raised `row_h` (62). The helper reports `codex_armoury` stopping on the iPad at "cell 56 pt against touch 62"; if a floor reads `row_h` there, it is corrected before the stamp's count is read.
22. The Level up after the writer's counts. The writer's numbers replace mine in point 20 wherever they differ: the foot of a card with two foot lines is 50.5 pt, because `Your mount gains War Barding.` wraps beside its picture in the right column; `dk.measure` gives `Knight's Lance` 148.5 at 21 and `Couched hits now Smite` 160.0 at 14 where I wrote 145.6 and 167.2 (STATED by the run panels drafter, 11:40 PM).
    - (a) The tools never move, so nothing that comes and goes may stand between them or under them. Helper lines are drawn only where the shape at that Text size holds every legal hand with them; that is fixed per shape and Text size, as one open is, never per hand. By the writer's count: the iPad and the computer at 100%. On the two phones they are not drawn at any Text size. This replaces the second sentence of 20 (c) and takes the helper lines out of the order of 20 (e); 20 (g) already said it for the sideways phone. Why: with the helper lines the upright phone leaves 361.5 pt for the three cards, so only a hand of three light cards keeps both them and the strip (the model hand is over by 33). Lines that are there for one hand and gone for the next move the four tools by 33 and 66 pt under the player's thumb; holding their room on every hand takes the strip from every hand that is not light. The strip is what a choice is weighed against; the captions teach four words. Exact rule C6 ("Use visible helper copy") is kept on the phones in three places: the four captions stand on the first hand with its lesson where they hold (the lessons' rows of Part 2 lay them), the captions of Hold and Banish stand as the first line of their pick steps, and each caption is read out for a screen reader. This amends C6 for the two phones. It goes to Brandon as a decision made for him, with the other way named (captions under the tools on every hand; then the strip gives way on every hand that is not light).
    - (b) The order on the upright phone at 100% is now: spare padding down to 8 pt; the pictures down to 48 pt; the strip not drawn for that hand. By the count the heaviest legal hand holds at the last step with 5 pt to spare (602.5 of 607.5, on the rebuilt HUD of L2). If the build puts it over, the writer says by how much and I rule that hand. One open is never taken at 100% on any shape.
    - (c) One open on the upright phone (125% and 150%): the writer's card, as counted. Closed: the picture at the left; the name with its pill; under the name the rank words and the pips on one line. Open: the same, then a hairline, then the stat lines and the foot lines over the card's whole width. By the count's heights a choice that opens still covers the place where its closed form stood, so a second tap in the same place takes it. The strip is drawn for a hand that holds with any one of its choices open, and not drawn for a hand that does not: decided when the hand arrives, never while the focus moves. At 150% the picture is 48.
    - (d) One open on a wide shape (the sideways phone at 125% and 150%, the iPad at 150%): two halves. The writer's proposal for the iPad is taken, and the sideways phone takes the same form. Left: the choices closed, stacked; they never move. Right: the choice in focus. On the iPad the right half is the open choice whole, as the tall card (480 and 482 wide; 403 and 371 high in 440: the writer's count). On the sideways phone the right half is one pane as high as the hand, between the rows and the rail, with the stat lines and the foot lines of the choice in focus; its picture and name are not drawn a second time; the row in focus wears the chosen rim and the pane's rim is the same gold, so that the two read as one. The use is 20 (f)'s on every shape. The writer counts the sideways form at 125% and 150%: `name_l` kept, the list as wide as its widest closed row needs, a stat line that does not hold wrapping. What gives there if the heaviest list or pane does not hold: the strip for that hand; then the pictures 40 pt; then, at 150% only, the HUD's band is not drawn while the hand stands and the hand takes the box from its top (about 45 pt more, the writer's figure). If it still does not hold, the writer says what is over and I rule. One open, then: both phones at 125% and 150%, the iPad at 150%, the computer never.
    - (e) The computer: the writer's proposal taken. The cards' block is as wide as the Text size asks, fixed per size, never per hand: 0.735 of the screen at 100% (as painted), 0.92 at 125%, the page at 150%. Helper lines at 100% only ((a)); the strip not drawn at 150%.
    - (f) The rail on the sideways phone is 163, 166 and 203 pt wide by the count. Its stack is 310 in 308: the gaps between the four tools share what is left and are never under 4 pt.
    - (g) While the Level up stands on the sideways phone the HUD's slot rows are not drawn; its own strip carries them. The HUD writer follows.

### G2R-13 Part 1, corrections, fourth list, continued (11:47 PM MT, Mon Nov 30, 2026): the first sheet on the stamped library

Opened by me at the picture's own size: `out/level_up/look/hand_standard_upright_phone.jpg` (the writer's sheet of 11:44 PM, painting left, build right, the stamp's `across` card with the band of 6), and the painting `UI58-3_m1 take 2` at 3.25 picture pixels to the point (`/tmp/lead_view/look8/lu_card1.jpg`, `lu_tools.jpg`). PROPOSAL of the lead.

23. The tools (asked by the Level up writer, 11:44 PM: on the stamp the tools stand with a word of 18.5 and no icon, because the plan keeps the widest cap's room on every device).
    - (a) The tools are painted without rivets. MEASURED by me on `UI58-3_m1 take 2`, `UI58-4_m1 take 2`, `UI58-2_m1` and `UI58-1_m1` (all four shapes opened): Reroll, Hold and Banish are gold plates with cut corners and a bevelled rim, Skip an iron plate with a pale steel rim; none carries a rivet; the icon stands at the left (about 26 pt on the upright phone), the word beside it at about 22 pt, near black on the gold. The kit holds that plate: `button.small` in its gold and its iron state (MEASURED by me on `references/kit/parts/button.small.gold.normal.webp` and `button.small.iron.normal.webp`, 1473 by 221 px: cut corners, a steel rim, no rivet). The library draws a tool on `button.gold` and `button.iron`, the riveted plates (`widgets.py` lines 182 and 434). So the `tool` kind is drawn on `button.small`, gold while a charge is left, iron for Skip, at the `tool` height: a kit piece, no stand-in. G2R-5 point 1 is amended by this much: the `small` kind never had rivets, and the `tool` joins it; `hero`, `main`, `second`, `danger` and `warn` keep theirs. A tool is told from a tab by its place, its icon and its count. Its run is read from band to band (`w.frame_in`). G2R-10 points 5 and 7 (the cap in the trailing rivet's seat, the seat's paint) fall: there is no seat. The redraw order's entry 2.3 already asks for this plate's painted gold rim. A writer whose own painting shows a rivet on a `tool` (the chest's Redraw) says so.
    - (b) On touch a tool shows its icon, its word and its count on one line at the `tool` size, centred, as painted. That is the plan's first state, not what the caps leave over: on a phone touch is the main case, and the stamp's sheet gave up the icon and three and a half points of the word there for a cap that is not shown.
    - (c) With keys or a controller the cap stands at the plate's trailing end, inside the frame's band. The icon stays where icon, word and cap hold together at the `tool` size; where they do not, the icon is not drawn while a cap is shown; where the word and the cap still do not hold, the word takes point 14's next step in that state only. The plate's size and place never change with the device: G2R-10 point 1 stands. Its point 2 is amended: the plates are planned for their widest state, and the inside of a plate is laid for the state it is in. Its steps (i) to (iv) are replaced by this point; (v) stands.
    - (d) The writer measures the four tools on each shape at its longest fills (N17) in both states and says where the capped state gives up the icon or steps the word.
24. Two things the eye sees on that sheet that are not kit pieces.
    - (a) The ink. MEASURED by me on the sheet (the darkest twentieth of each word's box): painted name, stat lines, rank words and foot line (4,0,0) to (7,1,0); built name (26,3,0), built stat lines, rank words and foot line (72,32,1) to (75,35,1). Point 6 stands and is not met: every word on parchment is the near-black ink, Bold, the stat lines, the rank words and the foot lines with it. No second, brown ink on a card.
    - (b) The state badges. The four paintings do not agree. On the two phones (`UI58-3_m1 take 2`, `UI58-4_m1 take 2`): `Weapon` and `Relic` a cream word on a dark face with a gold rim; `Mutation`, `Evolve Ready` and `New` a bright gold word on the same dark face. On the iPad (`UI58-2_m1`) the state badge is a pale gold ribbon with swallow tails and a dark word; on the computer (`UI58-1_m1`) a pale gold plate with cut ends and a dark word. Built: a gold face on every shape. One form for every shape, the phones': the state badge is the kind badge's dark plate with the word in gold, the Mutation's horseshoe before its word (painted before it on three of the four). Why: on the parchment a dark plate is the strongest mark the card has, and a pale gold plate on pale parchment is the weakest (seen on the iPad's and the computer's own paintings); one painted piece serves kind and state; and the gold face stays free for `Evolution` on the evolve cards (the redraw order's entry 1.9), the one state above these. The word's gold is the painted one, MEASURED on the sideways phone's `Mutation` by the writer before it is set.
    - (c) Seen and not asked of the writer: the parchment is paler in the painting (its lightest third (251,230,180) against the kit's (232,184,119)), the frame's bevel thinner and brighter, the sprigs slimmer, the pips faceted. All four are in the redraw order.
25. The tall tile and the cut corner (asked by the tile form helper, 11:47 and 11:50 PM, the second for the Loadout writer). Ruled 11:52 PM MT.
    - (a) The Loadout's starters stand four in a row as tall tiles: the picture above, the name under it, the price or `Equipped` under the name, all inside the rim. MEASURED by me on `UI73-3_m1 take 2` (934 px to 393 pt): four tiles of about 87 by 78 pt, picture over name over price, the padlock at the picture's top; the painted name is about 10.5 pt, under the table's 12, so the built tile is higher than the painted one and that is right (type is not shrunk). The rim and the ground are the wide tile's (point 21 (a)): code, STAND-IN, until the painted `well.art` nine-slice lands. The picture's room is as wide as the tile inside its rim and keeps the well's proportion. The words stand under it at their roles' sizes, the name with room for two lines where any name of the set needs two (N10). Rejected: the starters as wide tiles in two columns (it is a list where the painting, and the mount grid above it, show a row of pictures to pick from).
    - (b) One height for the whole grid, the tallest tile's. A writer may ask a higher tile (`high=`), never a lower one.
    - (c) Point 19 (d) on a tall tile is met by its build: the picture's room is set by the tile's width and the well's proportion, and the words never make it lower; the tile is as high as the picture and the words ask (MEASURED by the tile form helper, 11:52 PM, four across 361 pt: 84 by 136 at 100%, picture 69 by 66, words 51; words 62.5 and 75 at 125% and 150%). No column is given up for the words' height.
    - (c2) A column is given up only for a word: where a name of the set does not hold on two lines in the tile's width at a Text size, that grid takes the wide tile (point 21) in two columns, and in one where two do not hold. Never tall tiles in fewer columns (two across 361 pt would be 176.5 by 169 each).
    - (d) The cut corner. The wide and the tall tile take `radius` 3 today. The compose tool builder is asked for a cut corner on a rect (a `cut` key, the corner cut at 45 degrees, for fill and for line); when it is released the code-drawn tiles, wells and their focus and chosen lines take `cut` 3 in place of the radius. Why: every plate of this kit has cut corners and none has round ones (the redraw order: \"No painted pill has round ends\"), and the composed screens are what Brandon approves.
    - (e) A tall grid that keeps room for a button and whose name does not hold falls straight to the wide tile in one column, never two: the picture at the leading edge, the name beside it, the price and then the button at the trailing end, the button at its kind's size, its tap room never under `S.row_min`. In two columns a wide tile takes no button. (Asked by the tile form helper, 11:56 PM; ruled 11:57 PM MT.)
    - (f) A tall tile's name follows the library's reading of T1 (2): two lines at 100%, more at a larger Text size where the words break. The fall of (c2) is only for a single word that does not hold in the tile's width. MEASURED by the helper (11:55 PM): four starters across 361 pt, 100% tall 84 by 136; 125% wide tiles in two columns (176.5 by 52) because `Greatsword` in `fine` is wider than 69 pt; 150% wide tiles in one column (361 by 58.5); the sideways phone, the iPad and the computer keep four tall at all three sizes.

## G2R-13, Part 2 (1:09 AM MT, Tue Dec 1, 2026): the answers to the writers' 195 open questions

PROPOSAL of the lead (Project Planner) on every line; Brandon's to overturn. His words bind it (Nov 28 and Nov 30, 2026): "Make sure if you have to make a decision you really think about it. You do research and do what our competitors do." "Remember the easiest fastest option isn't always the best. We really need to think what's going to give the user the funnest best experience and the highest quality."

### How Part 2 is read

- The answers are the seven drafters' files in `lead/g2/part2/`: `run_panels.md`, `prompts.md`, `results_lessons.md`, `menus_a.md`, `menus_b.md`, `menus_c.md`, `hud_boss.md`. One block per question, under the collator's name for it (`pause 9`, `victory Q1`). In a block, AS PROPOSED means the writer's proposal is built; CHANGED means what the Answer line says is built; SHARED means the group's answer in `part2/SHARED.md`; LEAD means the point below that names the block.
- Order, the first over the next: this section; the fourth list (points 21 to 25); the third list (17 to 20); G2R-13a; corrections 1 to 16; Part 1; `SHARED.md`; a drafter's block. A point below that amends a ruling says so.
- What I read myself: `SHARED.md` and the cross check (`part2/CROSS-CHECK.md`) whole, every block marked LEAD, and every block the cross check names in its sections 1 to 5. The other blocks stand as drafted: their numbers are checked against tables 7 and 13 by the cross checker (its 3.7), not by me line by line. A block that proves wrong on a writer's sheet comes back to me with the sheet.
- A size given from a painting is the target. A width I counted is a count: where the writer's `dk.measure` and the lint say otherwise, the writer's number rules and the writer says so in its `DIFF.md`.
- Points are numbered P2-1 on. The number in brackets after a title is the cross check's.
- `S1` to `S11` and `N1` to `N11` with no file named are the groups of `part2/SHARED.md`. A point of `integrate2/NEW-SMALL-RULINGS.md` (its N1 to N17) is always named with its file.

### A. One rule where two families answered differently (cross check, section 1)

P2-1. A run panel's head on the sideways phone (1.1; `hud 8`, `evolution O12`, `chest 6`).
- N5 stands as written: the head of the chest, the evolution, the fusion and the choice stands in the HUD's band, over the clock.
- N2 is amended for that shape: while a run panel with a head plate is open on the sideways phone, the clock and the boss's plate, bar and tags are not drawn. They return to their places when the panel closes.
- Why: MEASURED by the hud_boss drafter (`UI84-4_m1`, `UI57-4_m2`, one scale): the head plate lies at x 270 to 582, y 24 to 78; the clock at y 22 to 42, the boss's name plate at y 46 to 69, its bar at y 73 to 86. The head covers both. The run is stopped while the panel is open, so nothing is missed. The other ways cost the card 30 to 45 pt on the shape with the least height, or make a part jump when a panel opens.
- The chest's head is one form in every moment of the chest: seal, fern leaves, the word, and the rule with its diamond; no rule on the sideways phone (N5). "Where it is painted" in N5 is read per screen, not per moment (5.11).

P2-2. The same question on the upright phone (4.5). Not ruled blind. The chest writer and the evolve writer lay the head at its painted place over the HUD as L2 has it, with a boss's block at its deepest (a name on two lines, the bar, the tags), and send the sheet. If the two collide, P2-1's rule is built there too (the boss's plate, bar and tags are not drawn while that panel is open) and the writer says so; no writer waits for me. UNKNOWN until those sheets.

P2-3. The lock lines (1.2; `world_map 6`, `loadout 4`, `stable 6`).
- Table 7 gains the role `lock`: 16, 16, 20, 30, Bold (the cells of `body`). It is the pair of lines that says how a locked thing is won, `Beat Castellan Vane` over `Borderland Keep • Level 10`, wherever it stands: the World map's tip, the Stable, the Loadout's focus line.
- The deed in the plate's bright ink, the place in its second ink.
- `world_map 6` changes from `label`; `stable 6`'s 14 changes; `loadout 4` stands, and M46's place is amended to it (one line, the mount in focus, inside the mount panel under the tiles, its room always held).
- A reason line on a card or over a dead plate (N11) stays `small`.
- Why: it is a sentence the player acts on, the weight of a prompt's lines (G2R-13a point 7); the three files gave it 20, 16 and 14 on three screens.

P2-4. A row of facts (1.3; `pause 5`, `victory Q5`, `remap_keys 4` and `5`, `stable 5`).
- A read-only fact row (a label at the left, its value at the right, nothing to press): the label in `body` Bold, the value in `value` Bold. The Pause's Stats rows, the results' gold lines, the Import prompt's fact rows and Settings' `Save status` rows are that one part.
- `label` (20, 20, 26, 32) is the label of a row that is a control: a switch, a slider, a row that opens.
- `remap_keys 4` and `5` change to this. `stable 5` stands as drafted (the mutation row's words in `value` Bold).

P2-5. A passing notice (1.4; `teach_captions 1` and `3`, `boss_warning 8`, `evolution O7`).
- One notice plate for every passing notice and every lesson: a solid dark face, a thin gold rim, cut corners, a stud at each end, 6 pt over and under the words. `plate.pointed` stands in (STAND-IN, K); the painted piece is in the kit redraw order.
- Its sentence is `body` Bold (16, 16, 20, 30) on up to two lines, cream; a weapon's name in it the same role in gold. This overrides `teach_captions 1`'s `small`. Why: it is read once, in play, with the eyes on the field, and the got-away line was laid at 16 already; one size for the whole family.
- Rule PN changes in one word, its piece (`ribbon.caption`, which is a heavy frame with an open middle: MEASURED by the results drafter). PN's one at a time, 4.0 s and the fade stand.
- R13's `{boss} got away.` stands in the notice plate, in the name plate's place above the bar. `boss_warning 8` changes in the piece only.
- The evolution's recipe line (`evolution O7`) is not a notice. It stands on a strip of the choice card's parchment with cut corners, drawn by code as STAND-IN (as point 21 (a)'s tile ground is), not on `ribbon.caption`; the strip joins the kit redraw order.

P2-6. Unlike kinds side by side (1.5; `chest 7`, `upgrades UQ1`, `victory Q3`). A pair that answers one question takes the taller kind's height (point 16): Redraw and Collect, BUY and REFUND. A row of more than two keeps each kind's height: Victory's `main` beside three `second` plates on the wide shapes.

P2-7. A new row of table 7, `call`: 21, 21, 30, 55, Bold (1.6). A short call to the player on the field: the boss warning's name (`boss_warning 3`) and `Hold to ride` (`teach_captions 2`). It is `name_l` on three shapes and `head`'s cell on the computer, where `name_l` 42 stood at three quarters of both paintings (53 px on the warning, STATED by the hud_boss drafter).

P2-8. The slot's sizes are named values, one per place (1.7).
- The HUD: 24, 28, 44, 72 (`hud 6`), two rows of six on every shape.
- The Level up's strip: 42, 36, 50, 72 (point 32).
- The Resume card: two rows of six with pips and no names on all four shapes, each slot as wide as the card's row gives and never under the strip's cells (`title 6`, pick (1)). M2 is amended for the card: the names are one tap away in the Resume panel.
- The Resume panel's named tile: 48, 58, 72, 108 (`title 14`).

P2-9. The seal's lap (1.8, 4.11). Of a seal that laps a plate's top edge, 0.40 of its height stands above the edge and 0.60 on the plate. So `settings 3`'s "about 25 pt above the panel's top" is 16.8 (seal 42), and a sideways panel whose top is at y 29 has its seal's top at about y 12.2, inside the design box. `level_up 1`'s reading is the right one.

P2-10. A helper line (1.9). Outside a plate, under it: `small` (S10). Inside a `second2`, and the tools' captions: `fine` Bold (third list, 17 (d) and 20 (c)). Both stand; the rule is by place.

P2-11. The price with BUY (1.10). In the shops the price stands on the plate (`BUY (coin) 400`, N11). In the Buy prompt the price stands in its own pill (`store 7`) and the prompt's BUY is bare: the price is not said twice in one panel.

P2-12. A width is measured in the style the word is drawn in (1.11). A count names its style, and the style is the one the library draws that word in on that screen (`dk.measure` with the style's name). The Level up's figures are the run_panels drafter's and the writer's (fourth list, point 22). A writer that quoted a width in another style than its screen draws counts again before it lays the cell.

P2-13. The padlock on a tile (1.12). On a tile with no name: at the foot's centre (third list, 19 (b)). On a named tile: over the picture, above the name. `loadout 6` stands: no name on a mount tile in the Loadout; the worn tile carries `Equipped` in `fine`.

### B. Against SHARED.md, the lists or the tables (cross check, sections 2 and 3)

P2-14. Victory's ground (2.1; `victory Q1`, pick (1)). N2 is amended: no HUD, the field sharp under black of about 50%, a named value for Victory (`victory_dim`). MEASURED by the results drafter: the painted field stands at 58 against 121 on the sideways phone and 57 and 54 against 110 and 115 on the computer, so "no dim" was not what is painted. Defeat keeps its own painted ground (LR75).

P2-15. The HUD's clock and level word (2.2, 2.7; `hud 2` pick (b), `hud 1` pick (b)). L2 is amended in two cells.
- The clock: `head` (24, 24, 40, 55), bare, in the outlined numeral style (`hud 3`); sparks on the three wide shapes only. It is the one number that says how long is left, and L2's own measure of the painting gives 19 pt type, not 14.
- The level word on the iPad and the computer: `small` (18, 26); its numerals `value`. The number that changes is larger than its label, as painted.
- `hud 4`, `hud 5` and `hud 9` stand as drafted on L2.

P2-16. FALLEN's width (2.3; `pause 9`, pick (b)). S7 is amended: the side panel is one part with two named values. Controller lost: 269, 348 pt, 668 px. FALLEN: 309, 400 pt, 718 px, as painted, its inner edge 1 L clear of the rider's ring. Why: MEASURED by the prompts drafter, `Rise again` and `Fall` side by side ask about 280 pt against about 237 inside 269; the panel that decides whether the run goes on keeps its two buttons side by side at their full step.

P2-17. The Upgrades header on the computer (2.4; `upgrades UQ8`, pick (b)). N9 is amended for this one view: no bar; Back as the arrow box and the wallet plate in the two top corners; the title with its seal and rule on the panel's head, as `UI72-1_m1` paints it. Back and the wallet stand where the bar would put them.

P2-18. The Credits' head on the sideways phone (2.5, 3.3; `campaign_ending 5`): N5's small head, seal 42 and `display2` by its steps.

P2-19. The Resume card's words (2.6; `title 7`). Point 9 is amended for the card, which has a full form and a compact form. Upright phone, iPad, computer: `RESUME` in `display2` on the upright phone and `head` on the iPad and the computer, the three lines in `label`. Sideways phone, the compact card: `RESUME` in `head` (24), the three lines in `body` (16).

P2-20. A stat with every rank bought (2.8; `upgrades UQ5`). N11's third line is amended for this case: the dead plate stays and reads `BUY` alone, with `All ranks bought` in the line's room (plan line 478; `UI72-1_m1`). An owned or locked thing still has no plate.

P2-21. The chest's summary cards (2.9, 4.1; `chest 2`). N6 is amended.
- The name stands on one line where every name of the catalogue holds in the card; where the longest does not (180 pt against 174.5 on the upright phone, STATED by the drafter), every card of that shape keeps two lines' room (N10).
- Four or five cards (a chest pays 1, 3 or 5: 80%, 17%, 3%). Upright phone: rows of two, a last odd card centred. Wide shapes: one row where the cards hold at two lines of name; else two rows, the lower one centred. The writer's count says which, per shape and Text size.

P2-22. `EQUIP` in a foot bar (2.10; `outfitter 14`). N7's "right half" is the place, not the width: `EQUIP` is `main` at the bar's trailing end, 139 pt wide on the upright phone as painted (MEASURED by the menus_b drafter). The width is a named value per shape (`equip_w`): on the other shapes as wide as the word and the plate's ends ask at that shape's `main`.

P2-23. Rows of tabs (2.11, 2.12; `outfitter 13`, `settings 3`). Point 18 is amended in two places. The Outfitter: one row of five tabs on the sideways phone, the iPad and the computer (479.5 pt at 18 in 718, STATED by the drafter; Round 5 paints those shapes and the files are on this machine); two rows on the upright phone. Settings: point 18's grid of two rows of three is the upright phone's; one row of six on the sideways phone.

P2-24. RESTART and LEAVE (2.13; `pause 2`). Point 16 stands: equal widths where they cost one step or less. The writer counts both ways and says which it built. My count, not a measure: `RESTART` 128.8 and `LEAVE` 89.9 at 28; as wide as each asks holds at the 0.72 step, equal halves at about 0.61 in 314 pt, one step apart.

P2-25. The Level up's seal on the iPad and the computer (2.14; `level_up 3`): 56 and 78 (G2R-13a point 18 is the later line).

P2-26. Which control on Main is gold, and where focus opens (2.15, 5.34, 5.35; `title 8` pick (2), `title 9`).
- One control on Main has the gold face and dark ink, the thing to do next: the Resume card while a run is saved; else `View victory` while a show is owed (exact rule F6); else `LEVEL SELECT`. Every other control there is iron with a cream word. Table 13 gains a gold face for `second2` (`LEVEL SELECT`'s kind).
- The glow is the focus ring only; no rim of a second kind (`title 8`, way (1), falls).
- `title 9` is CHANGED: `View victory` is `main` with the gold face, mixed case as its key has it, the seal at its left, centred, as wide as seal and words ask; `LEVEL SELECT` under it is iron. If the plan lets a Resume card stand at the same time, the card is the gold one and `View victory` is an iron `second` under it. Why: F6, "Main and Upgrades do not throw away an unseen earned reveal or ending. Main shows View victory for an unfinished presentation": the mount and the new land wait behind it, so it is the next thing to do. The painting says the same: MEASURED by the Title writer (`main_menu/look/DIFF.md` M10), `View victory` wears the gold glow on the upright phone and the iPad and a gold face on the sideways phone, and `LEVEL SELECT` is unlit.
- First focus on Main is the gold control.

P2-27. The fourth list over four blocks written before it (2.16 to 2.19): `level_up 5` (point 23 (b) and (c): the icon goes before the word steps), `level_up 1` and `2` (point 22), `teach_captions 6` and `hud 8` as section D below now has them.

P2-28. The Outfitter's tiles (2.20, 4.9; `outfitter 10`, `11`). See P2-49.

P2-29. Numbers (section 3). The sideways short header's seal is 42 (`codex_armoury Q1`). The section pill's word on the computer is 32 (`loadout 9`). `gold_strip_h` (36, 36, 60, 82) is the head strip, not the gold block (`chest 9`). The Main's lettering is 256 pt wide on the sideways phone (`title 3`).

### C. Blocks that left a form or a number open (cross check, section 4)

P2-30. `READY` on a slot (4.2; `hud 6`, note). LR142's phone form on every shape: the slot's gold double frame and its corner star, no word. The key `run.hud.ready` stays and is read out for a screen reader. LR142 is amended (it kept the word on the iPad and the computer). Why: MEASURED by the hud_boss drafter with `dk.measure`, `READY` at the floor is 47.2 pt against a slot of 24 or 28, 60.7 against 44, 87.6 px against 72; it holds over one slot on no shape and would lie over the next. The painted word is near 7 pt.

P2-31. Sizes a block left to "the painted figure" (4.3, 4.4, 4.7, 4.8, 4.13, 4.14): the part card, the reveal card and their wells (`evolution O11`); the boss's name plate (`boss_warning 4`); Controller lost's wider value at 125% and 150% (`pause 10`); Victory's three stat plates (`victory Q6`); the found banner's plate width and the red ribbon's place (`found_banner teach 4`, `victory Q2`); the fan's angles and the lock-in tiles (`chest 5`, `chest 12`); the clock's outline (`hud 3`). Each is a named value in the library, per shape, read off the painting by the writer with the measurer's table, written in the writer's `DIFF.md` with the sheet it was read from, and asked of the library builder; never typed in a module. I rule on the sheet, not on the number.

P2-32. The boss's bar (`boss_warning 4`, `7`; S5). As drafted: one design for every boss, the lord too: a name plate with pointed ends and a rivet each end on a separate pointed bar, the name in gold in `value` Bold; the notches on the bar; the gate clock's strip, the twin's pill and the tags under the bar. The bar: 16, 16, 24, 38 high; 296 pt long on the sideways phone (so every name holds on one line: `boss_warning 7`'s 223 is amended), 400 on the iPad, 625 px on the computer; on the upright phone from the slots to x 377.

P2-33. The warning (`boss_warning 1` pick (a), `3`). The painted order, the name and then the kind; the name in `call` (P2-7), gold; the kind word in `section`, cream, between two short rules; `banner.danger` as STAND-IN. R12 is amended in the order only.

P2-34. Mount won (4.6; `mount_won stable 8`): `CONTINUE` is `main` (S1 keeps `hero` to four buttons); the name's plate is a named value as P2-31.

P2-35. The FALLEN mark (4.12, 5.21; `victory Q11`): the ring, on every shape, 3 L across (98 pt at 32.1 pt per L on the upright painting), drawn by code as STAND-IN. It gets its plan line at integration (LR153).

P2-36. The Loadout and the Outfitter on the three wide shapes (4.15; `loadout 1`): Round 5 for what stands where. The computer's Outfitter sheet (`UI39-1`) was opened by no one in these files: its writer opens it before it lays that shape and lists what differs.

P2-37. Rivets on `tool` (4.16; `chest 8`, `evolution O13`): none. Skip and Redraw are drawn on `button.small`, iron (point 23 (a)); Redraw with no charge left as point 36's dashed dark plate with R22's reason line.

### D. The Level up (the lead's own topic)

P2-38. The sideways phone's form. This amends the fourth list's 22 (d) and 22 (g), and N2 for this shape.
- While the Level up stands on the sideways phone nothing of the HUD is drawn, at every Text size. The hand takes the design box from its top: 357 pt.
- Over the rows: the panel's own strip of twelve in one row at 36 (point 32). It is the build the choice is made against.
- The rail at the right (158 pt wide by the writer's count of 12:17 AM): the head `LEVEL UP` in `display2` at the largest step that holds in the rail (the writer names it), the counter, the health plate, and the four tools at its foot. The tools never move, between hands or between Text sizes.
- The health plate on the rail is the HUD's own piece at the HUD's size (the bar with its numerals, `79 / 100`), centred under the counter.
- Why health stays: the painting shows the whole HUD during the choice (`UI58-4_m1 take 2`, opened by me), and one hand cannot be chosen without it: the Supplies hand offers `Heal`, `Restore 10% of your health.`, against `Gold` (`SCREENS-run.md` line 999). Level, clock, gold and kills bear little on the choice; they return when the panel closes.
- Why the HUD's row goes at every size and not only at 150%. MEASURED by me on the writer's model sheets (`out/level_up/look/m22_sideways_100.jpg` and `m22_sideways_150.jpg`, opened again at 1:03 AM): at 100% the model draws the HUD's row and three open rows and no strip, so the build the choice is made against is not in view; at 150% it draws no HUD, the strip, a list and a pane. MEASURED by the writer (`COUNT-14.md`): under the row the room is 308 pt; at 100% the heaviest legal hand is 296.5 without the strip and 332.5 with it, so the strip would come and go between hands; with the row gone (357) every legal hand at 100% keeps it. At 150% the model hand does not stand under the row at all (over by 8 at the least air). The build is worth more to the choice than the row, and a strip that comes and goes between hands moves the rows under the thumb.
- The HUD writer follows: its `.over` list for the sideways Level up is empty.

P2-39. What gives way on the sideways phone when a hand does not hold, in this order (it replaces 22 (b)'s order on this shape): the air between badge and name down to 2; padding down to 8; the pictures down to 48; the strip is not drawn for that hand. In the one-open form (list and pane), if the closed rows are still over, they take `name` in place of `name_l` for that hand; LR321 (3) is amended for that case. MEASURED by the writer (`COUNT-14.md`, 12:17 AM): with `name` the hand of the three longest names holds, 351 of 357 at 150%. When room returns the air goes back to 8 first. The writer counts 100% and 125% again with 357 pt: where three open rows hold for every legal hand at a Text size they stand open, and the one-open form is for the sizes where they do not (by shape and size, never by hand).

P2-40. The upright phone: as the third and fourth lists have it. The writer's asks of 12:18 AM: at 150% a pick step draws no caption; air back to 8 first; on the iPad and the computer the tools' captions are drawn at 125% and 150% only where every legal hand holds with them at that size.

P2-41. The first hand (2.18, 5.31; `teach_captions 6`). This amends 22 (a) and the lessons' block.
- The two phones: the strip of twelve is not drawn on the first hand at any Text size. In its place both lessons stand in one notice plate (P2-5): on the upright phone under the head, as wide as the cards; on the sideways phone over the rows, `Choose a weapon or relic` at the left and the tools' lesson at the right where each holds on one line, else one over the other. `Choose a weapon or relic` comes first. The lessons are never the thing given up.
- The four tool captions are not drawn on the phones' first hand. 22 (a) gave them that place "where they hold". They do not: by the writer's count the upright first hand with them is 756 pt against a room of 694 (`COUNT-14.md`, the row `first`, card A; 62 over), and still 705 with the strip gone and the well at 48, before the lessons' plate is laid.
- Exact rule C6 ("Use visible helper copy") is kept on the phones by five things: the tools' lesson on the first hand (`Reroll, Banish and Hold use charges. Skip is free.`); Hold's and Banish's captions as the first line of their pick steps (but for P2-40's case); the Banish confirm's sentence; every caption read out for a screen reader; and Reroll and Skip, which say what they do by their word, their count and `+{xp} XP`. C6 is amended to this for the phones at integration.
- The iPad and the computer: one notice plate with both lessons between the strip and the first card. The second lesson's painted place under the tools falls: the tools never move. On a first hand the strip is the first thing given up.
- Competitor: the Vampire Survivors wiki's Level up page names Reroll, Skip and Banish and says nothing of captions under them (https://vampire.survivors.wiki/w/Level_up, read by me): whether it draws any is UNKNOWN.

P2-42. A dead tool that still holds a charge (exact rule C1, "Show a reason when a tool has a charge but no target or alternative"). Wherever helper lines are not drawn, its reason shows in the `tooltip` part on a tap or on focus (LR243 (3), "any later case").

P2-43. Smaller points. `level_up 4` stands: the pick step's prompt is a sentence in the head's place, not a head, and `LEVEL UP` keeps its size on the other moments (5.6). The Supplies hand is a form of its own, and its well is 1.5 times that shape's `card_well`: 96, 84, 132, 156 (5.7; `level_up 6`). The sideways row's well is `card_well`, 56; 20 (g)'s 64 falls.

### E. The picks on the other blocks marked for the lead (cross check, section 5)

P2-44. One line each; the block has the ways and their costs.
- `evolution O9` (5.1): pick (2). Skip stands while something plays; at rest only the answer button, as on the chest.
- `store 8` (5.16): pick (b). The painted arrangement on the sideways phone, the iPad and the computer (the title at the tile's right); the upright phone as it is. M58 is amended: one order of reading in every moment (title, price, lines, CANCEL at the left, BUY at the right), not one arrangement on every shape.
- `remap_keys 3` (5.17): pick (c). With keys or a controller focus returns to the box and its text is selected; on touch nothing takes focus and the keyboard stays down until the box is tapped; CONTINUE stays lit while the box holds text.
- A stack of two buttons in a prompt (5.18; `pause 6`): the action above, Cancel at the foot, in every stacked prompt, Abandon and Refund too; their painted Cancel on top falls (G2R-5 point 5 and N5 of `integrate2/NEW-SMALL-RULINGS.md`, which rest on https://developer.apple.com/design/human-interface-guidelines/alerts and https://m3.material.io/components/dialogs/guidelines).
- `store 9` (5.19): as drafted, the plain pair, `Now` and `Next` each over its figure, a gold rule with its diamond between.
- The Refund prompt (5.20; `upgrades RQ1`): focus opens on CANCEL.
- `remap_keys 10` (5.22): the panel of a save this build cannot read gets a title, `SAVE NOT LOADED`, in `display2` under its seal (key in P2-54). Point 20 gives every panel a seal and a word, and a panel that stops the player at the door with no title reads as a fault.
- `pause 8` (5.23): as drafted.
- `victory Q8` (5.26): pick (3). The upright Victory keeps its full head; `UPGRADES` stands beside `RETRY` in one row between `NEXT LEVEL` and `MAIN MENU`, the pair's words at the third step (about 20 pt); the damage rows are 28 pt as painted, so all six stand in view on a plain win (the writer's sum; UNKNOWN until built). The plan's own brief for this shape read "stacked single column + 2x2 button grid" (`SCREENS-run.md` line 1224, opened by the results drafter and by me). The competitor does not cut the list either: on the upright phone Vampire Survivors gives the weapons' table a second page (https://vampire.survivors.wiki/w/Results, read by the results drafter).
- `title 6` (5.32): pick (1), in P2-8.
- `remap_keys 12` (5.36): as drafted, a second size of the library's key cap (P2-55).
- `world_map 10` (5.44): as drafted. The current land's count is gold; the knight is its sign by shape, so M35 is met.
- `upgrades UQ3` (5.56): each shape as its own painting. Phones and iPad: no icon and no coin on a row. Computer: the stat's icon and the coin before the price; the icons are STAND-IN until painted.
- `upgrades UQ7` (5.57): `5/5` as painted, on all four shapes, by a key (P2-54).
- `upgrades UQ2` (5.58): row pips as P2-55 names them.
- `codex_armoury Q4` (5.59): confirmed as drafted.
- `hud 7` (5.64): pick (c). The Pause box is 48, 48, 64, 76: on the iPad the gear's cell, on the computer Back's twin; in the box's top right corner in every moment.
- `store 2` (5.71): the seal may lap above y 60 on the five upright header views (Store, Land view, Codex, Stable, Upgrades); plate, Back, word and wallet stay inside. The seal's top then stands at about y 48 to 50, with 0 to 2 pt of air under the Dynamic Island (STATED by the menus_c drafter from https://github.com/6fmh/winisland/blob/main/docs/apple-dynamic-island-geometry-research.md). How that reads on a device is UNKNOWN: the first device build is looked at for it.

### F. Screens ruled beyond a pick

P2-45. The sideways Main with a Resume card (`title 3`, pick (A), made exact). The lettering is the word alone, no crest and no rule, in the band between the column and the wallet, one step down (about 218 pt in the 245 pt band, MEASURED by the menus_a drafter on `UI68-4_m1 take 2`). On the views without a card it stands in the column as painted. Every control keeps its place and its size; the lettering is the one thing in the column that is not pressed.

P2-46. The World map.
- `world_map 1`, pick (a): `UI70` is the model on every shape. One unbroken road; the second row runs right to left, so the next land always lies beside the one just won and the fog lifts onto a neighbour; the lord flags, the knight and the tip are on it. The two `UI81` moments (the fog lifting, the map fully open) are built on that arrangement.
- This changes the row order of the picture Brandon chose (Idea A, Nov 28, 2026, read by the menus_b drafter as rows left to right). It goes to him with both pictures and is his to turn back.
- `world_map 2` follows: the iPad as `UI70-2`, four over four with tall plaques; its `name` is 22.
- `world_map 4`: the computer's panel at the right over the map, about 440 px wide, one height in every state (its fullest), the land's name in `head` on up to two lines; the lands four over four to its left.
- `world_map 5`, pick (a): the iPad's tip is one plate across the map's foot (the name, then the lock lines, or the count and ENTER). M37's word for the iPad is amended to "at the map's foot".
- `land_view 6`, pick (c): a plain crown badge at seal 10's upper right while it is locked; the painted flag under the number once it is open. The badge is STAND-IN (K). Slay the Spire shows where its boss waits from the start: "Every boss has a unique portrait shown at the top of the Spire map" (https://slaythespire.wiki.gg/wiki/Boss, read by the menus_b drafter). Here where the lord waits is shown from level 1, and who he is stays the land's reveal.

P2-47. The Loadout (`loadout 3`, pick (c), made exact; M45 is amended).
- All pickers stand open in one column in the painted order. The head, the preview and RIDE OUT do not scroll.
- The preview takes what the pickers leave and is never under 120 pt (`loadout_preview_min`). Where the column does not hold with the preview at 120, the column scrolls under the preview and the preview stands at 150, the height `m2` paints.
- The starters: four tall tiles in a row (point 25): 81 by 125.5 pt across 349 by the Loadout writer's count (STATED, 12:20 AM).
- Competitors (read by the menus_b drafter): Archero shows every equipped piece on one screen (https://www.gamedeveloper.com/design/finding-the-fun-archero-part-2---progression); on Vampire Survivors' stage screen everything stands open, only the list scrolls and START is fixed (https://vampire.survivors.wiki/images/Stage_Selection_UI.jpg).

P2-48. The Stable (`stable 1`, pick (b); `stable 6` changed).
- The stall shows the chosen mount on every shape, in full colour, a locked one with the padlock at its foot (point 30), with its name plate and nothing else on the stall. The tile of the mount that is ridden carries `Equipped`.
- The upright phone: no lock panel over the stall and no button on it. A foot bar is pinned at the screen's foot as the Outfitter's is, one height in every state: `EQUIP` (`main`, P2-22's width) at its trailing end for an owned mount; the `Equipped` pill for the ridden one; the two lock lines (P2-3), centred, for a locked one. Stall, name plate and cloth strip are pinned at the top (`stable 3`); the list scrolls between.
- The sideways phone, the iPad and the computer: the painted detail plate carries the padlock and the lock lines, or `EQUIP` (`main`, N7), or the `Equipped` pill.
- `stable 2` to `5` as drafted. `stable 7`: the painted order of the six rows, Fire, Storm, Steel, Frost, Holy, Blight (four paintings agree, MEASURED by the menus_c drafter).
- Why the stall shows the chosen mount: one behaviour on every shape, M65 holds, and the player sees large the mount he is working toward. Vampire Survivors does the same: "Selecting a specific character tile will modify the bottom character information panel" (https://vampire.survivors.wiki/w/Character, read by the menus_c drafter).
- Why a foot bar and not a bar under the stall (`stable 6`, way (b)): the Stable and the Outfitter are the two places where a thing is put on, and the hand finds `EQUIP` in one place in both; a bar under the stall takes 64 pt from the middle of a list that scrolls already.

P2-49. The Outfitter (2.20, 4.9; `outfitter 10` to `14`).
- The wide tile (point 21) on every shape. The square tile with the name under it (`outfitter 11`) falls: one tile for the grid on every shape.
- The tile's name is `small` Bold (14, 14, 18, 26) on up to two lines; N10's `name` is amended for this tile. The painted name is about 15 pt on two lines (point 21 (c), my read). At 14 two columns hold on every tab of the upright phone at 100% (STATED by the tile form helper and the Loadout writer, 12:20 AM). MEASURED by me (1:05 AM) for the longest look name, `Black and white dye, quartered`: it breaks as `Black and white` over `dye, quartered`, 104.6 and 96.1 pt at 14 Bold, 119.6 and 109.8 at 16. The writer's sheet of the Dye tab at 100% is the proof; if it does not hold there, that tab takes one column and the size stays.
- The upright phone: two columns on every tab at 100%; at 125% and 150% one column on a tab where a name does not hold in two. The grid is at least 346 pt wide inside the panel. The painted panel line is kept (STAND-IN).
- The iPad and the computer: as many columns of wide tiles as hold the longest name of the list by point 21 (c)'s test; the writer's count says how many.
- The foot bar: one height per Text size (56 at 100%, 94 at 150%), `EQUIP` at its trailing end (P2-22). The achievement in focus shows its name, and under it its goal and count once the key has `{goal}` (S11).
- The name plate between the turn arrows: `name_l`. The upright preview: 190 pt. The tabs: P2-23.

P2-50. The Credits' ground (5.37; `campaign_ending 8`). N1 is amended. The Ending's painting stands under the Credits only once the ending has been seen. Before that, Credits opened from Settings stand on Settings' ground: the menu's landscape under black 60%, or the stopped run under black 75% when Settings was opened from Pause. Why: in full light the Credits showed the game's last picture to a player who has not won it.

P2-51. The Ending (5.27, 5.28; `campaign_ending 1`, `2`). It draws no Back arrow, as Mount won (M74): `CONTINUE` is the one thing to press; Escape, `B` and the device's Back return to that Victory with the ending still owed. The Ending joins point 27's list of views that keep their own heads.

P2-52. A region that scrolls is clipped at its top and its foot only, never at its sides: a tile's rim, its focus ring and its glow are drawn whole to the left and the right (the Loadout writer's ask, 12:20 AM).

P2-53. The boss writer's fifteen PROPOSALS (`out/boss_bar/look/DIFF.md`, `out/boss_warning/look/DIFF.md`): 4, 5, 7, 14 and 15 fall; 6 is changed (the got-away line stands in the notice plate, P2-5); 1 stands (one name size per shape); 2, 3 and 9 to 13 stand as fixtures and content; 8 follows L2.

### G. Orders that follow

P2-54. Text keys, one order to the text tools builder. All PROPOSAL; the names are its to better. Until a key lands, a layout carries the line marked STAND-IN.
- `menu.store.achievement_task` gains `{goal}` (S11).
- `{charges}` and the three tool keys of N17 (`integrate2/NEW-SMALL-RULINGS.md`).
- `menu.upgrades.rank_count`, `{rank}/5` (`upgrades UQ7`).
- `run.evolve.recipe`, `{weapon} + {relic}`, and `run.fuse.recipe`, `{weapon_a} + {weapon_b}` (`evolution O7`; LR76: no sentence is assembled from pieces).
- `menu.save.incompatible_title`, `SAVE NOT LOADED` (`remap_keys 10`).
- `menu.stable.equip`, `EQUIP` (N7; the Stable has `Equipped` only).
- The placeholder rows and the two keys of P2-60.

P2-55. The library, one order to the layout library builder.
- Roles `lock` (P2-3) and `call` (P2-7). The gold face of `second2` (P2-26).
- New parts: the notice plate and the parchment strip (P2-5); the well with lined rows (`settings 5`) and the foot band inside a panel (`campaign_ending 7`); two pictures in one tile (`codex_bestiary Q7`); the outlined numeral style for the bare clock (`hud 3`); a second size of the key cap, its letters in `small`, 29 pt on a 48 pt slot and 43 px on 72 (`remap_keys 12`).
- The gold block: one block for the chest, Victory and Defeat, 48, 45, 69, 88 high, the figure in `number_l`, the war chest line under it in `small` Bold (`chest 9`; R23's `fine` is amended).
- Row pips 10, 10, 14, 20 at a pitch of 14, 14, 20, 28 (`upgrades UQ2`). The Pause box 48, 48, 64, 76 (`hud 7`).
- The named values of P2-8, P2-14, P2-16, P2-22, P2-31, P2-32 and P2-47.
- Its own proposals of 12:14 AM (`dk/LIBRARY-2-NOTES.md`, "PROPOSALS of the second step"): all stand as built; the sideways row's well is `card_well`, 56.

P2-56. The compose tool, to its builder: a part's focus ring takes a `cut` key, and code-drawn tiles take `cut` 3 (point 25 (d)); what lies under a `"dim": "panel"` layer is not live, as under every dim layer (its mend of 12:41 AM, proofs done 12:56 AM; accepted); the `ink` colour (about #070100) and the `badge_gold` style as the library builder asked; a scrolling region's clip as P2-52. One question: do the checks read a turned box by its outer bounds (`chest 5`)? If not, the flat fan stands as a reported K.

P2-57. The lessons' break (5.30; `land_rules teach 7`). A notice of two lines breaks at a sentence end where each part holds one line, at the sentence end nearest the middle where there are three; else the breaker's lines. The break is computed in the lessons module from the string's own full stops. It is never typed into a string or a key.

P2-58. Art (5.13; `chest 11`): the Round 5 front-view chests, closed and open, are cut into the art catalogue as STAND-IN for the chest's moments.

P2-59. The kit redraw order gains: the notice plate, the parchment strip, seal 10's crown badge, and the two faults seen on the Level up model sheets (the picture well as a flat dark square, the gold `button.small` as a flat face).

P2-60. The fill of a relic's foot line (asked by the Level up writer, 1:02 AM). By the method of N17 of `integrate2/NEW-SMALL-RULINGS.md`.
- `run.card.partner_evolves_one` (`Evolves {weapon}`) and `run.card.partner_evolves_two` (`Evolves {weapon_a} or {weapon_b}`) are filled by the placeholder table with `Horn of the Long Winter`, an evolved name. No play reaches that: a relic evolves a base weapon (exact rules A1 and D3; the relic table of `GAME-PLAN-systems.md` names one or two base weapons for each relic).
- The placeholder table gains `{base_weapon}`, `{base_weapon_a}` and `{base_weapon_b}`, longest `Cinder Hatchets`, "A base weapon a relic evolves", and the two keys take them. Until the text file carries the rows the strings tool fills the two keys so (`_RULED_FILL`).
- MEASURED by me (`dk.measure`, 12 pt Bold): `Cinder Hatchets` is the widest of the 18 base names, 90.7 pt (next `Knight's Lance` 83.2, `Storm Falcons` 80.6). `Evolves Cinder Hatchets or Cinder Hatchets` is 244.1 pt and breaks 151.1 over 90.7 in the upright card's foot column of 164: two lines. The widest real pair, `Evolves Cinder Hatchets or Storm Falcons`, is 234.0.
- No third line is kept for that foot. STATED by the writer: a third line costs 13.5 pt on every hand with a two-weapon relic and puts both phones' pick steps over at 100% (8.5 and 11 pt).
- The lint still guards the day the catalogue changes: a base name wider than the row's fails the text check.

### H. What is still UNKNOWN after Part 2

- Whether a run panel's head clears the boss's block on the upright phone (P2-2): the two writers' sheets say.
- How the seal reads under the Dynamic Island on a device (P2-44, `store 2`).
- Whether Vampire Survivors draws captions under its level up tools (P2-41).
- Every named value of P2-31 until its writer's sheet is opened.
- The row order of the World map is Brandon's to confirm (P2-46).

### I. Which points name which screen (beyond the screen's own family file)

- HUD: P2-1, P2-2, P2-8, P2-15, P2-30, P2-38, P2-44 (`hud 7`).
- Boss bar and warning: P2-1, P2-5, P2-7, P2-32, P2-33, P2-53.
- Level up and Banish confirm: P2-25, P2-27, P2-37, P2-38 to P2-43, P2-60.
- Lessons (first hand, captions, found banner, land rules): P2-5, P2-7, P2-41, P2-57.
- Chest: P2-1, P2-2, P2-6, P2-21, P2-31, P2-37, P2-55 (the gold block), P2-58.
- Evolution, fusion and the choice: P2-1, P2-2, P2-5 (the recipe strip), P2-31, P2-37, P2-44 (`evolution O9`), P2-54.
- Pause and its prompts: P2-4, P2-16, P2-24, P2-31, P2-44, P2-60 (the Build tab uses the two keys).
- Victory, Defeat, FALLEN: P2-4, P2-6, P2-14, P2-16, P2-31, P2-35, P2-44 (`victory Q8`), P2-55 (the gold block).
- Mount won, the Ending, the Credits: P2-18, P2-34, P2-50, P2-51.
- Title, Main, the Resume card and panel: P2-8, P2-19, P2-26, P2-29, P2-45.
- Settings, Remap keys, the save prompts: P2-4, P2-9, P2-23, P2-44 (`remap_keys 3`, `10`, `12`), P2-54.
- World map and Land view: P2-3, P2-46, P2-44 (`store 2`).
- Loadout and Outfitter: P2-3, P2-13, P2-22, P2-23, P2-36, P2-47, P2-49, P2-52.
- Store and the Buy prompt: P2-11, P2-44 (`store 2`, `8`, `9`), P2-54.
- Stable: P2-3, P2-4, P2-13, P2-48, P2-54.
- Upgrades and the Refund prompt: P2-6, P2-17, P2-20, P2-44, P2-54.
- Codex: P2-29, P2-44 (`codex_armoury Q4`, `store 2`), P2-55.

## G2R-13 Part 2, corrections, first list (P2C-1 to P2C-34)

Project Planner, 2:01 AM MT, Tue Dec 1, 2026. Every line is a PROPOSAL of Project Planner unless it is labelled MEASURED, STATED or UNKNOWN. This list stands above Part 2. The order, the first over the next: this list; Part 2's points; the fourth list; the third list; G2R-13a; corrections 1 to 16; Part 1; SHARED.md; a writer's block.

What it rests on: the cross checker's second pass (`part2/CROSS-CHECK-2.md`, 20 findings); the writers' counts mailed 1:20 to 1:59 AM; the Level up model's twelve sheets (`dk_compose/out/level_up/look/m22_*.jpg`, all twelve opened by me); four of the HUD's ten sheets and a crop of its upright level row beside the painted one at about 2.5 times (`/tmp/lead_view/hud_row_upright.png`), opened by me; `UI75-3_m1` (the Store's cards) and the Round 5 sheet `UI22-3` (the chest's summary), opened by me.

Section A names the earlier lists. B changes points. C is what the Level up model teaches every writer. D answers each writer. E is for the three builders. F is the release to render.

### A. Names

P2C-1. How the earlier lists are named from now on: "Part 1 point N" (lines 172 to 288 of `RULINGS-G2.md`); "13a point N" (lines 329 to 365); "third list point N" (points 17 to 20); "fourth list point N" (points 21 to 25); "correction N" (1 to 16); "P2-N"; "P2C-N". Where Part 2 wrote a bare point: line 626 and line 672 "point 25" are the fourth list's; line 598 "Point 20" is Part 1's; line 587 "20 (g)" is the third list's; line 527 "Point 18" is the third list's; S1's "(point 18)" is Part 1's; line 531 is 13a's.

### B. Points changed

P2C-2. The first hand's lessons (changes P2-41).
- Upright phone, iPad, computer: two lesson plates. `Choose a weapon or relic` under the head. `Reroll, Banish and Hold use charges. Skip is free.` directly over the tools; on the upright phone on two lines, broken at the sentence end (P2-57).
- Sideways phone: P2-41's one plate over the rows stands.
- P2-5's "up to two lines" is per plate.
- The Level up writer counts every legal first hand with them. What gives way, in order: the pictures to 48, the padding to 8, the air beside a plate to 4.
- MEASURED by the cross checker: the two sentences are 366.3 pt and 185.3 pt at 16 Bold.

P2C-3. `Hold to ride` stands on the lesson plate, in `call`, cream (painted so on `5_UI29-3_m1`; the lessons writer's proposal).

P2C-4. The notice plate is one part with two skins (amends P2-5 and rule PN).
- `plate.lesson`: a bevelled gold rim, wide cut ends, domed studs. For a lesson: the Level up's and the chest's lesson strips, the first hand's two plates, `Hold to ride`, the boss lesson. Models: `kit-redraw/order_crops/plate.notice.r6.lesson.webp`, `bar.hint.webp`. It merges the redraw order's entries 3.15 and 3.16.
- `plate.notice`: a flat dark face, a thin gold rim, one small flat stud at each end (about 3 pt across, its centre about 7 pt in). For a passing notice: the found weapon, a land's rule, the got-away line. Model: `plate.notice.r6.found.webp`.
- Why two: MEASURED by me on crops of both rounds (`/tmp/lead_view/notice_crops.png`): the four painted lessons are all bevelled; the painted notices are flat. A lesson waits for the player; a notice passes.
- Sizes, words and P2-5's other lines stand for both.

P2C-5. P2-38 amends fourth list point 22 (f): the sideways Level up's rail is one width, 158, at every Text size; its head takes the largest `display2` step that holds.

P2C-6. On the sideways phone P2-39's order replaces fourth list point 22 (d)'s and third list point 20 (g)'s. Fourth list point 22 (b) is the upright phone's only.

P2C-7. P2-40's three asks are granted. The third amends fourth list point 22 (a) and 22 (e).

P2C-8. The padlock stands on the picture, centred at its foot, on every tile form (the tall tile, the wide tile, the low tile).

P2C-9. Named values that Part 2 left as numbers in a sentence. Each is the library's, per shape; the writer who owns the place asks for the name: upright results rows 28; the Outfitter's upright preview 190; the Loadout's preview over its scroll 150; the computer's map panel 440 px; FALLEN's ring 3 L (96.3 pt at 32.1 pt a L); the second key cap 0.6 of its slot's height. P2-55's list of parts gains what P2-35, P2-44, P2-46 and P2-49 name.

P2C-10. The gold block (P2-55): a coin stack, a divider and the figure, nothing else, one height per shape: 48, 45, 69, 88. `War chest: +{amount}` stands on a dark pill centred just over the block, in `small` Bold. MEASURED by the library builder: with the pill the pair is 69, 66, 95, 125 high; `number_l` and a `small` line do not both hold inside 48 or 45.

P2C-11. A foot bar's height is the larger of its `main` plate plus 8 and its fullest lines plus their padding, one height per Text size on a shape. MEASURED by the Loadout writer: 74.5 at 100% and 126 at 150% on the upright phone.

P2C-12. The Level up's strip (corrects P2-8's second line, where 42 on the upright phone is wrong).
- Upright phone: one row of twelve, each cell as wide as the row gives (about 24): third list point 20 (d).
- Sideways phone: one row of twelve, cells 36.
- iPad and computer: two rows of six, cells 50 and 72, as painted (`UI58-2_m1`, `UI58-1_m1`); one row of twelve at a Text size where a legal hand misses with two rows. Fixed per shape and Text size by the count, never per hand.

P2C-13. Settings on the iPad and the computer is a rail of six `tab` plates at the list's left, as built (rail 214 pt and 311 px wide; tab 64 with words 26, and 75 with 38). Third list point 18's rows are the two phones'.

P2C-14. Section I of Part 2, made whole. Besides the points it lists, these name your screens: Loadout and Outfitter P2-28, P2-29; Stable P2-22, P2-44; Level up P2-8, P2-9, P2-10, P2-12; HUD P2-27, P2-31, P2-55; Boss P2-2, P2-31; Lessons P2-27, P2-31; Chest P2-29, P2-56; Ending P2-55; Settings P2-50, P2-55; Title P2-55; Upgrades P2-11, P2-55. P2-52 is for every view that scrolls.

P2C-15. P2-10 stands: `fine` Bold inside a `second2` and for the tools' captions. Line 374 and `title 8` are amended to it.

P2C-16. The Loadout's focus line is one line, as painted (`UI73-3_m1`): the name, a dash, then the state or the lock sentence, at 16 Bold. It has no place line; the Stable and the World map carry the pair of P2-3. Line 464 is amended in its last three words.

P2C-17. Victory's and Defeat's stat plates (`victory Q6`) are a part of their own, not P2-4's fact row.

P2C-18. Where Part 2 changed an earlier ruling and did not say "amended":
- P2-51 amends S9 (the Ending).
- P2-45 amends S2 (the sideways Main menu with the Resume card).
- The Pause box 48, 48, 64, 76 amends LR-K3 (5) for the iPad and the computer. Back stays 48, 48, 56, 76.
- Row pips 10, 10, 14, 20 (pitch 14, 14, 20, 28) are for a row beside its numeral; Part 1 point 31's 14, 14, 21, 30 are for a rank standing alone.
- P2-24 changes `pause 2`: equal widths where they cost one step or less.
- P2-22 amends N7.

P2C-19. Section H of Part 2 (UNKNOWN until built) gains: `victory Q8`, six rows in view; the Dye tab's two columns at 100% (the writer builds one column until the scroll's clip is in the library); `UI39-1`, opened by no one (the file is under `/home/user/workspace/tdr/references/drafts/round-5/`). The turned box question was closed at 1:13 AM.

P2C-20. The sideways Outfitter's columns follow fourth list point 21 (c).

P2C-21. The chest's summary (amends P2-21 and N6; `chest 2`).
- (a) One card per reward position that gives a rank or a transformation: one to five. Exact rules D4 and D5: a position with no legal target pays `chest_overflow_gold` and draws no card, so a chest of five shows four when one overflows.
- (b) Upright phone. One card centred. Three: two over one, as painted (`UI22-3` m5 to m7). Four: two over two. Five: three over two, the lower two centred, each card a third of the row less its gaps. Not two, two, one: MEASURED by the writer, three rows ask 578 pt of 449.5.
- (c) Sideways phone: one row for any count. MEASURED by the writer: five get 140 pt each; two rows ask 295 of 207.5 and never hold.
- (d) A name that does not hold its card takes two lines first (N10). Then, on a view of four or five cards only, every name of that view steps one role smaller, down to `small` Bold. Why a smaller word here and nowhere else: five rewards come from 3% of chests and from a war chest; the other ways out cost a picture, or a scroll in the one view that is all reward.
- (e) The summary's give-way order gains two steps at its end, on every shape and Text size. After the picture's field at `art_min`: the opened chest under the cards gives way (smaller, to half its painted width at the least, then not drawn). Then, at 125% and 150% only: the cards scroll between the head and the foot row, which do not move (clipped by P2-52; the first row whole in view; the cut row is the cue). At 100% no summary scrolls and no card loses its picture.
- (f) Sideways phone: a spent Redraw's reason stands at Redraw's left in the foot row, and the first chest's lesson (`Press Collect to take it.`) at Collect's left in the same row (the chest writer's and the lessons writer's proposals).
- (g) The five tables of one screen's painted layout that the library did not name (`chest_head_top`, `chest_fan`, `chest_peak3`, `chest_peak5`, `chest_peak_seal`) stay in the chest's module as its one table `_NV`, each row with its sheet. That is not a size typed in a module.

P2C-22. The Evolve or Fuse choice takes the Level up's forms where its two cards do not hold whole (amends R27 in its "two cards whole" half; still nothing scrolls).
- MEASURED by the writer: two cards whole hold on the computer at every Text size, on the iPad at 100% and 125%, on the upright phone at 100%.
- Upright phone at 125% and 150%, iPad at 150%: one open, as the Level up has it on that shape (fourth list point 22).
- Sideways phone, every Text size: the sideways Level up's form (P2-38, P2-39). Nothing of the HUD is drawn; the head stands at the rail's top; `Not now` with its helper line (S10) stands at the rail's foot, where the tools stand; the choices are rows at the left, closed or one open by the count. N5 and P2-1 ("the head: one form, one place") are amended for this screen on this shape as P2-38 amended them for the Level up.
- Why: it is the same act on the same shape, pick one card of a few. One form to learn.

P2C-23. The HUD (amends L2 and P2-15).
- (a) Longest values: the HUD writer's `out/hud/look/VALUES.md` stands (MEASURED by it on the plan's model, 1,000 seeds a lord level): `Level 99`, `200 / 200`, gold `99,999`, kills `99,999`, `+9`. Health is capped by rule at 200. No rule caps the level, gold or kills: past these the numeral steps down to `fine` Bold before any plate laps another. That rule goes to the build.
- (b) The count of level-ups waiting (`run.hud.levelups_waiting`) is drawn on the seal's face, centred, `fine` Bold, gold, in the outlined numeral style; while it shows, the seal under it is the plain wax with no star. It takes no room in the level plate on any shape: the plate ends after `Level 99`. Why: MEASURED by the writer, the largest count seen is `+2`, and the room held for it in the plate is empty for most of every run.
- (c) The clock on the upright phone is `name_l` (21). The other shapes keep `head` (24, 40, 55). Why: MEASURED on the painting, the clock is 19 pt (L2) to 22 pt (the HUD writer), 47 pt wide; at 24 it is 60.8 wide and touches both neighbours (seen by me on the crop).
- (d) The upright level row (x 16 to 325): the level plate as wide as `Level 99` asks; the gold plate as wide as `99,999` asks; the clock's letters keep 8 pt of air or more on each side; the health plate takes the rest, up to the painted 90; anything over goes to the clock's air.
- (e) The outlined numeral style: the outline stands 0.06 of the type size outside the letter (a stroke of 0.12 em: the compose tool builder's proposal from the HUD writer's reading; built was about twice that).
- (f) Wide shapes: the health bar as long as painted, 108, 170, 260; the experience bar as high as painted on the iPad and the computer, 17 and 27 (10 on both phones, L2); the gold and kills plates as wide as their longest values by (a).
- (g) The iPad's and the computer's level numeral in `value` (P2-15) stays a STAND-IN until one line can carry two sizes (section E).

P2C-24. A key's longest value is its own where a rule or a measure bounds it. So far: the HUD's five (P2C-23 (a)); `run.chest.redraw`'s `{n}` is `9` (`chest_redraw_charges` = 1 today); the tools' charges `9` (N17 (1)). The text tools builder keeps each in `strings.PENDING_PH` with the rule or the measure that bounds it, and `--longest` reads them. No bound without one: a writer who wants a bound mails the rule's file and line.

P2C-25. The Store's card and the tiles (the tile helper's 1:46 AM mail; `store 1`).
- (a) The card stays 110 and third list point 19 (d) stands. The rule between the name and the status line takes 5.5 pt there, its diamond 5.5 (painted about 7 on `UI75-3_m1`): the picture keeps its half, 46 of 92.
- (b) A lord-locked tile carries the padlock alone (19 (b)), as S11's card does. Its lock pair stands in `lock` in the pane or the foot bar of the tile in focus: P2-3 names those places, and a tile is not one. That keeps Armour in two columns on the phones.
- (c) A tile's name is cream; the tile in focus takes gold, as painted (`Pyre Nova` on `UI75-3_m1`). The Outfitter's `small` Bold names the same.
- (d) A locked tile's dim lies on the tile's ground only, never over its picture (Part 1 point 30). As built.

P2C-26. The Abandon prompt's action reads `ABANDON` on both of its titles (new key `menu.abandon.action`), not `CONFIRM`. Why: the two run prompts name their act (`Restart`, `End the run`); one design; a button that names its act is read without its title. The text tools builder lists every other prompt whose action still reads `CONFIRM`, and I rule them in one line.

P2C-27. A prompt or panel too tall for its shape at a Text size. The head and the buttons never move and are always in view (T1 point 3; correction 11). At 100% the head takes its next step down until the panel holds. At 125% and 150% what lies between them stands in one well that scrolls, two whole rows in view at the least, clipped by P2-52. The Saves prompts on the sideways phone are the first: MEASURED by the writer, Import preview asks 360.5 of 357 at 100%, 417 at 125%, 457 at 150%; Incompatible 359.5 at 150%.

P2C-28. The Loadout and the Outfitter.
- The upright Loadout's preview is 150 over a scroll at every Text size (P2C-9): accepted.
- The worn mount's tile is too narrow for `Equipped` (MEASURED by the writer: 57 pt in 43.5). It carries a gold tick badge (`icon.tick`) at its upper right and the chosen rim; the word stands on the focus line.
- At Text sizes over 100% the look's name plate stands under the preview, as the first line of the scroll. The arrows keep their place. The preview does not grow, and the figure's room is never under its room at 100%.
- The turn arrows are a named value, 52, 52, 64, 76 (`loadout 7`). The library's `w.turn_arrows` uses `S.iconbox` today.
- The sideways foot bar is judged on its sheet: the Round 6 Outfitter is painted upright only in what I hold (`UI74-3` m1, m2).

P2C-29. `EQUIP`'s width (changes P2-22): on every shape as wide as the word at `main` and the plate's ends ask (`equip_w`); about 148 on the upright phone. P2-22's 139 falls.

P2C-30. The computer's Pause panel is as high as its list asks, up to the safe box less two `S.pad`; its list scrolls only past that. MEASURED by the writer: fourteen Stats rows ask 609.5 px and the painted height leaves 500.5. Why: a list that scrolls beside 400 px of empty screen.

P2C-31. The lessons and notices (the lessons writer's 1:44 AM mail).
- The found line breaks before the weapon's name on every shape: the sentence on the first line, the name alone on the second, in gold. One form for every name. MEASURED by the writer: the longest name asks 861 px on one line and the plate holds 807.
- A notice plate is never wider than the HUD's caption room: 357 on the sideways phone and 934 px on the computer where P2-31's readings were 390 and 976.
- At 125% and 150% a notice may take three lines on the two phones. The plate goes to its widest first, and a picture in it gives way before a line is added.
- P2-57's break for rules 2 and 6 and the boss lesson waits on the tool's key (section E); the breaker's lines stand in until then.

P2C-32. The focus ring lies under a badge or a key cap that laps the card's edge: the badge is drawn over the ring. Seen by me on the computer's Level up sheets, where the ring strikes through `Weapon` and `Mutation`.

P2C-33. A row of cards that are read across (the Level up's three on the iPad and the computer) shares its head's height and its foot's height, so the two rules of every card stand level. Painted so. MEASURED on the iPad sheet at 125%: the three foot rules stand at three heights.

P2C-34. FALLEN stands at the right, as painted (the results writer's proposal).

### C. What the Level up model teaches every writer

From the twelve sheets and the Level up writer's four notes:
1. Count your legal cases from the rule, not from your fixtures. The Level up's legal hands come from exact rule A1: 18 base weapons, 12 relics.
2. `--shape X --text-scale 1` also renders the moments your module pins at 125% or 150%. Check what you asked for before you render.
3. A 16 pt picture loses its edge to the trim: open one at full size before you sheet.
4. `w.card_foot` items passed as `(pictures, words)` draw no tick.
5. A cure at a Text size is fixed per shape and Text size by the count over every legal case. It never changes between two cases on one shape and size: nothing a hand can do may move a control.
6. Where a painted row holds only because its words are painted under the floor (11 to 12 pt), the row gives way by its ruling's order; the words keep their role.

### D. Each writer

Where a line says "as built until the sheet", your count rules, you change nothing, and I rule when I open the sheet.

Level up. P2C-2, P2C-12, P2C-32, P2C-33. The `Mutation` badge lacks its horseshoe (fourth list point 24 (b)). Tell me what the thin gold line at the panel's right edge is at 150% on the upright phone. Remake the upright phone on the rebuilt HUD (your room 607.5: the model's 568 and the strip's 32 hold); helper lines by P2-40. Your proposal is accepted with one addition: on the upright phone's one-open sizes a hand still over takes `name` for all three names. The sideways phone at 100% and 150% and the iPad at 150% read well.

HUD. P2C-23, P2C-24. Rebuild the upright row to (b), (c), (d) and send the lord sheet again with the typical and the longest values side by side. Sparks, plates, seal, bars: the kit's (K), in the redraw order.

Boss. As built until the sheet: the upright banner under the slots across the design box (MEASURED by you: 199 pt holds 2 of 128 names on one line); the got-away line on four lines at 150%; Guarded at the bar's left end. The Dread Runner lacks a key in the HUD's boss table: ask the HUD writer.

Lessons. P2C-3, P2C-4, P2C-31. The chest's and the Level up's writers make your room (P2C-21 (f), P2C-2).

Chest. P2C-21. P2-2's sheet at release: the boss's block, the kill count and the slots not drawn under the head stands as built until then. `Redraw (99)` over its rivets is cured by P2C-24.

Evolve. P2C-22. Build the sideways form now.

Pause family. P2C-30. As built until the sheet: `CONTROLLER LOST` on two lines on the iPad (third list point 17 (d) allows two); `pause 10`; `pause 8`; Leave's width; the computer's width at 125% and 150%.

Results. P2C-17, P2C-34. As built until the sheet: S10's pair at its own heights; `defeat Q6` three in a row on the computer; P2-16's clear and step; the upright Victory's damage rows. Total gold is the gold block of P2C-10, at the place Q5 gives; one gold block on a results screen.

Title and Main. P2C-26. As built until the sheet: `title 3`, `title 10`, `title 12`, P2-45.

World map. As built until the sheet: the computer's padlock at the count's left; `WORLD MAP` at 24 at 125% and 150% on the upright phone; pan and scroll at Larger Text on the iPad and the computer; the fog at .74 against the Land view's .86.

Land view. As built until the sheet: the rows scroll under a fixed START; the boss rows on two lines for the longest name; the fact lines as single centred `body` Bold; the rule's height.

Loadout and Outfitter. P2C-16, P2C-20, P2C-28, P2C-29.

Store. P2C-25. As built until the sheet: the body from y 152; the sideways frame 333; `upgrade_rank` 550; the 150% cures on the sideways phone; Dyes under a NEW badge at 150%.

Stable. P2C-8, P2C-29. Your count when it is clean.

Upgrades. As built until the sheet: the upright pair stacked; no art on the sideways phone; the iPad pair by need; the computer's rows and the singles in the list. Your four open questions wait for the sheet.

Codex. P2C-24 answers your question: yes, with the rule's line. As built until the sheet: the tabs at 15 and 18; the chips scroll sideways; the sideways Bestiary's eight columns; the form name under the line.

Settings. Accepted as built (P2C-13); judged on the sheets.

Saves. P2C-27.

Ending. As built until the sheet: Credits on P2-50's three grounds; the Title's lettering width; the computer's legend beside CONTINUE; the icon grounds from the master.

### E. The three builders

Library: the two skins of the notice plate and its widths by the lessons writer's count (P2C-4, P2C-31); the gold block's pill (P2C-10); the foot bar's height (P2C-11); the cards' shared head and foot (P2C-33); the ring under a lapping badge (P2C-32); a button's word sized by its key's longest value, not the word drawn (the chest writer's `Redraw`); `w.Scroll` to ask `"clip": "y"`; the turn arrows' own value (P2C-28); the low tile's rule at 5.5 (P2C-25); a line that carries two sizes, or the level numeral as its own item (P2C-23 (g)); the names the writers asked for under P2C-9.

Text tools: your proposals 1, 2 and 4 are accepted and 5 is yes; 3 is changed by P2C-29. P2C-24's per-key longest values, with the HUD's five and `Redraw`. The new key of P2C-26 and the list it asks for. TX6 is still owed.

Compose tool: your two proposals are accepted as working values (`halo_min_em` 0.06; the outline 0.12 em). The key `"break": "sentence"` for P2-57.

### F. Release to render

Every family whose count is clean renders now. The order of Part 1 point 46 is kept by the slot wrapper, not by waiting.
1. Before you render: delete the pictures of your old builds that no sheet uses (keep `look/`). The disk has 1.2 GB.
2. Text size 100%, the four shapes, every moment, the upright phone first. 125% and 150% only where a cure changed the arrangement (Part 1 point 48). Through the slot wrapper, under nice.
3. A sheet beside the painting for every moment that has one (`lead/g2/look/sbs.py`). Open every sheet yourself before you mail. `DIFF.md` written again, each difference with its letter.
4. Mail me under 150 words: the count of pictures and sheets; up to four sheets I must open, each with the one question it answers; what still stands in.
5. When the library's second stamp lands (its aim is 3:10 AM), remake only the layouts whose STAND-INs it cures, and their sheets.
A writer whose count is stuck renders the screens that are clean and counts the rest again on this list first.

## G2R-13 Part 2, corrections, second list (P2C-35 on)

Project Planner, begun 2:13 AM MT, Tue Dec 1, 2026. Every line is a PROPOSAL of Project Planner unless it is labelled MEASURED, STATED or UNKNOWN. This list stands above Part 2 and above the first corrections list. A point is added as a writer's count or a sheet asks for it; each carries its own time.

P2C-35 (2:12 AM). The chest on a view of five (amends P2C-21 (b), (c), (d); `chest 2`). Asked by the chest writer at 2:10 AM: after P2C-21, 53 of 56 layouts are clean at 100% and three miss, all views of five on the phones (MEASURED by it: upright, a card a third of the row is 115 pt and `Sunderlance` in `small` Bold asks 133.5, of which 50 is the ribbon's two rivets; upright `war_chest`, two rows of cards ask 508 of 449.5; sideways `war_chest`, one row asks 250 of 193.5, and 202 with no picture).
- (a) On a view of five, peak or summary, the name's ribbon carries no rivets: plain cut ends. The name takes the largest of `name`, `small` Bold that holds. MEASURED by me on `Round 5 UI23-3` moment 3 (the sheet at 150%; the phone is about 195 px wide on it, so this is by eye): the five painted cards carry no rivet beside the name.
- (b) Upright phone, the summary of five: five rows, not cards. Each row the page's full width; the picture at the leading edge, square, as high as the row's inside, `art_min` at the least; on the first line the name in `name` Bold, the rank change at the line's end in the peak's pale pill; under it the stat tags in `small`, two to a line where both hold, else one to a line. All five rows one height, the tallest by `--longest`; `gap` between rows. The opened chest is not drawn. The head and the foot row stand as on every summary. At 100% the five rows hold whole and nothing scrolls. At 125% and 150% the rows scroll between head and foot row (P2C-21 (e)).
- (c) Sideways phone, the summary of five: the sideways Level up's rail form (fourth list point 22; P2C-5). Nothing of the HUD is drawn. The rail (158) at the right: `TREASURE` at its top, the gold block under it, Collect lowest at its foot, Redraw over Collect, a spent Redraw's reason over Redraw. The five rows of (b) at the left, as high as the safe box.
- (d) The first chest's lesson on a phone's view of five: its plate stands over the rows. If the rows then do not hold whole they scroll: this one view, at any Text size. (The first chest ever opened is a view of five only by the 3% roll.)
- (e) iPad and computer: one row of five cards, as built. The peak of five stays as painted on every shape (upright two, two and one).
- Why rows. A card a third of the row breaks a stat tag such as `Couched damage +10%` in two and outgrows the room; every other way out costs the picture, the tags, or a scroll at 100% in the one view that is all reward. A row keeps the picture, the name, the rank change and every tag in view at once. The peak before it shows the five cards as painted, so the jackpot's picture is not lost; the summary is where the player reads what changed. The row with a picture, a name and a line of text is this kind of game's own form for an item: Vampire Survivors lists its level-up options as rows of an icon box, the name, the level and one line of text (STATED by a description of its screens, https://www.vibecodeapp.com/templates/vampire-survivors , read 2:14 AM MT; its wiki gives three or four options, https://vampire.survivors.wiki/w/Level_up ), and shows a chest of five as five icons with no text (https://vampire.survivors.wiki/w/Treasure_Chest ). Survivor.io offers three cards (STATED, https://kupon.kr/en/blog/survivor-io-beginner-guide ). Neither shows five rewards with their figures, so neither settles this view; the row is the form of theirs that carries text.
- No five-item summary was ever painted (MEASURED by the writer's search: `war_chest` is carried from `UI22` m5 and `UI23` m3). So this form is a new one and is said to be one; Brandon sees it composed.

P2C-36 (2:09 AM). P2C-25 (c)'s "the tile in focus takes gold" reads: the chosen tile (the one whose detail the pane shows) or the ringed one; every other name is cream. Built so by the tile form helper in `tiles.py` version 9 (MEASURED by it: three test files exit 0, 297 layouts, 0 misses).

P2C-37 (2:09 AM). P2C-29's "about 148" is withdrawn; the rule stands (`EQUIP` at `main` plus the plate's ends). MEASURED by the Stable writer with `w.button_w`: 157, 147, 195, 274.
