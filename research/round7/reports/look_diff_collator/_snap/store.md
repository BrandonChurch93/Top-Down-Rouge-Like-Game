# Store: reference against composed, every difference

Store layout writer, Mon Nov 30, 2026, written 9:30 to 9:41 PM MT.
Labels: MEASURED (read off a sheet I opened, at the sheet's px per pt, good to about 2 pt), STATED (a named file), PROPOSAL (mine).
Letters: R a ruling says so; F a floor cannot be held otherwise; C the plan corrects the painting's content; K the kit lacks the piece; B to be rebuilt to the reference.

## Sheets (MEASURED: 32 made, 32 opened)

`out/store/look/<moment>_<shape>.jpg`, reference left or top, composed right or bottom. Composed pictures are run 5's Text size 100% (made 9:16 to 9:24 PM MT, exit 0).

| Moment | computer | iPad | upright phone | sideways phone |
| --- | --- | --- | --- | --- |
| tab_weapons | UI75-1_m1 | UI75-2_m1 | UI75-3_m1 | UI75-4_m1 take 2 |
| tab_armour, item_lord_locked, item_achievement_locked | UI75-1_m2 | UI75-2_m2 | UI75-3_m2 | UI75-4_m2 take 2 |
| tab_dyes | UI75-1_m3 | UI75-2_m3 | UI75-3_m3 take 2 | UI75-4_m3 take 2 |
| tab_banners | UI75-1_m4 | UI75-2_m4 | UI75-3_m4 | UI75-4_m4 take 2 |
| tab_card_frames | UI75-1_m5 | UI75-2_m5 | UI75-3_m5 | UI75-4_m5 take 2 |
| tab_horse_cloth | UI75-1_m6 | UI75-2_m6 | UI75-3_m6 | UI75-4_m6 take 2 |

No sheet is a MATCH. The painted Store is one design on four shapes; the composed Store holds the plan's content under the floors and carries little of that design.

## A. Arrangement (what stands where)

A1. [B] Header, all shapes. Painted: one riveted plate; Back box at the left; crest (seal and laurels) over STORE in the centre; a divider under STORE on the upright phone, rules at each side on the wide shapes; the wallet plate at the right. Composed: STORE at the left beside Back, no crest, no divider, a thin band. STATED cause: LR332 (6) L4, which the lead now doubts. Rebuild: centred title with crest and divider. Need: `chrome.header` in the painted form (G2R-13's title banner and header).

A2. [F] Header and foot, upright phone. Painted header plate stands at y 17 to 94 pt and the bottom pane ends at y 828 pt (MEASURED, sheet at 1.282 px per pt). The safe box is y 60 to 818 (STATED LR302, plan line 541). Composed: header from y 60, BUY ends at 802. The painting has 53 pt more height than the floor allows; the design is kept, the room is found in A6 and A7.

A3. [F] Sides, sideways phone. Painted content spans x 27 to 823 pt (MEASURED); the safe box is x 59 to 793 (STATED LR302, M52). Composed stands inside. The painted panes are 64 pt wider in all than a real phone allows.

A4. [B] Weapon preview, all shapes. Painted: medallion in the centre, the name large under it, a divider, the description and the pool note centred under that. Composed: on the phones the medallion at the left with the description at the right and no name; on the iPad and computer a very large ring with one small line at the bottom edge; the name stands outside the preview at the left. Rebuild: medallion centred, name under it, lines centred. Need: nothing new on the phones; the name inside the preview on every shape (see A5).

A5. [B] Name and BUY, all shapes. Painted: the selected item's name is centred and large (about 27 pt on the upright phone, MEASURED) on a plate or between ornaments, and BUY carries its coin and price: `BUY (coin) 400`. On the iPad, computer and sideways phone the name and BUY stand inside the preview's frame; on the upright phone in a framed pane pinned at the bottom. Composed: name at the left in 16 pt, the price as a loose line under it, BUY with no price (my PROPOSAL 2, now withdrawn). Rebuild: name centred, price on the button. Need: a button that takes word, coin and number (`w.button(..., price=)`), and a framed bottom pane part.

A6. [B] Stock, upright phone. Painted: two whole rows of two cards under the preview (cards about 120 pt high, MEASURED), nothing cut. Composed: one whole row and a cut row; on Weapons the first row is cut under the preview because the stock is scrolled to show the selected card. Rebuild: cards 120 pt high (picture, name, divider, price); the stock frame y 416 to 682 (plan line 541) then holds two rows of 120 with an 8 pt gap inside 266 pt only if the frame's inner room is 9 pt, so the card room and the list's frame are tightened. On Weapons the stock is not scrolled at rest: two starters, the heading, the found pair as painted cannot all show with four starters (see C1), so the heading and found row show whole and the starter row above is the cut one only when a found weapon is selected. Need: `w.card` with the painted face (A9) at a set height; `w.Scroll` with no inner band above the first row.

A7. [B] Preview on the sideways phone. Painted: one frame holds the figure on its plinth, the turn arrows at the plinth's sides, the name, and BUY. Composed: a small frame for the figure, the name and price under it, BUY under that; the figure is about half the painted size. Rebuild: one frame, figure fills the room above the name, BUY inside the frame at the bottom. Need: nothing beyond A5.

A8. [B] Stock columns. Painted: two columns of large cards on every shape (computer cards about 495 by 388 pt, iPad about 245 by 250 pt, sideways about 222 by 111 pt, MEASURED), four cards in view. Composed: four columns on the computer, three on the iPad and sideways phone, small cards (computer 229 by 175 pt), up to sixteen in view. Rebuild: two columns at the painted card size. PROPOSAL to the lead before I do: Armour has 19 looks and Dyes about 24 (MEASURED in my layouts); at two columns the computer shows 4 of 19. Three columns on the computer and iPad keeps the painted card look at about two thirds its size and shows 6 to 9. I rebuild to two unless told three.

A9. [B] Card face. Painted: picture large at the top (about 60 percent of the card), name centred under it, a thin divider with a diamond, then the status line (coin and price, OWNED, or padlock and lock line). Composed: small picture, name, status, no divider, wide empty margins. Rebuild to the painted face. Need: `w.card` face with divider and status row (G2R-13's shared card).

A10. [B] Found weapons heading. Painted: upright phone, a pill centred on a rule; wide shapes, a bar across the stock with the words centred between two short rules. Composed: a strip with the words at the left and the pool note as a line under it (my PROPOSAL 1). Rebuild: centred heading; the pool note moves into the preview under the description, as painted. Need: `w.section_head` centred (pill on a rule, and the wide bar).

A11. [B] Turn arrows. Painted: two curved gold arrows at the plinth's sides, no box. Composed: two 48 pt square iron buttons in the preview's bottom corners; on the computer a key cap under each. Rebuild: the arrow drawn free at the plinth's sides, its 48 by 48 touch box kept and not drawn. Need: `w.turn_arrows(plain=True)`; kit K4.

A12. [R] Legend row and key caps on the computer (`Q Previous Tab`, `E Next Tab`, `Esc BACK`, `[` and `]`). Painted: none. STATED RULINGS-6 M25 (LR402): caps show when a keyboard or controller was last used. The row stays; it should not push BUY up.

A13. [B] Locked item selected (item_lord_locked, item_achievement_locked). Painted Armour sheets show the lock on the card only; the selected item there can be bought. Composed detail: the name at the left, a blank gap of about 40 pt, then a small padlock and two lines at the left. Rebuild in the painted pane's form: name centred and large, lock line centred in BUY's place with the padlock at the painted size (about 24 pt), no blank gap. Reference carried over: UI75 m2's bottom pane.

A14. [C] Starters in view. Painted Weapons shows two starters (Greatsword, Knight's Lance); the plan has four (STATED `SCREENS-menus.md` line 62: the Greatsword free and three bought with gold). Composed shows four.

A15. [C] Stock order and names. Painted Armour starts with Tourney Champion, Old Legion, Borderland Keep, Crowned Marshal; painted Dyes shows `Patterned Damascus steel`, `Obsidian Ember dye`. Composed follows the catalogue's rows and names (Knight's Plate owned first, then land sets; my PROPOSAL 4 on order).

A16. [C] Achievement line. Painted: `ACHIEVEMENT`, then the goal as a sentence and the count (`Win all 80 levels. • 9 of 80`). Composed: `Dawnbringer: 9 of 80` by `menu.store.achievement_task` (`{achievement}: {done} of {count}`, STATED text file line 481). Note for the lead: plan line 531 says `exact goal and count`; the key gives the achievement's name, not its goal. One of the two lines should move.

A17. [C] Computer name plate's second line `Plate armour set • Cosmetic look`. No key in the text file holds it. Composed has none.

## B. Size and weight (what is large, what is small)

MEASURED on the upright sheets unless said; font size is read as capital height over 0.7.

S1. [B] BUY's word. Painted about 32 pt, dark ink, with a 31 pt coin and the price at about 28 pt; plate about 343 by 51 pt with its rim (amber face 310 by 43 at y 759 to 802, MEASURED on the reference by colour). Composed 19 pt on 361 by 56. Computer: painted plate about 695 by 116 pt with a word near 80 pt; composed 796 by 72 with 24 pt. Rebuild at G2R-13's button size. Need: the ruled `button` size per shape.

S2. [B] Selected item's name. Painted about 27 pt, gold, centred (upright); composed 16 pt. Computer painted about 60 pt; composed about 22. Need: a `name_large` role (G2R-13).

S3. [B] Card price and OWNED. Painted price digits about 22 pt with a coin about 20 pt; OWNED about 17 pt. Composed price 14 pt, coin 12, OWNED 13. Need: role sizes.

S4. [B] Card name. Painted about 16 pt on the upright phone (same as composed) but about 44 pt on the computer and 24 pt on the iPad; composed 22 and 16. The phones hold; the wide shapes are rebuilt with A8.

S5. [B] Card picture. Painted fills the card's width (upright: about 150 pt wide in a 180 pt card); composed about 70 pt in the same card. Rebuild with A9.

S6. [B] Preview figure. Painted figure with plinth about 250 pt wide on the upright phone; composed about 150 pt. On the sideways phone about 215 against 115. Rebuild: figure sized to the frame, plinth under it.

S7. [B] Weapon medallion. Upright painted about 125 pt across, centred; composed about 140 pt at the left. Computer painted about 420 pt with the name and lines under it; composed about 520 pt filling the pane. Rebuild with A4.

S8. [R] Tab labels. Painted one line each, about 17 pt, condensed for CARD FRAMES and HORSE CLOTH on the upright phone. Composed 15 pt, those two on two lines. STATED plan line 501 and LR244: 15 pt, one or two lines, 16 pt from the plate's edges, tabs 115 by 52. If G2R-13 gives tabs a larger size I take it.

S9. [B] Tabs on the computer. Painted label about 36 pt on a plate about 310 by 74 pt; composed 19 pt on about 291 by 56. Need: ruled tab size per shape.

S10. [B] Wallet and Back. Painted wallet plate about 99 by 33 pt with a 20 pt coin stack; composed a 84 by 26 pt oval. Painted Back box about 52 by 50 with a heavy gold arrow; composed 48 by 48 with a thin pale arrow. Need: `chrome.header`.

S11. [B] Weight. Painted: the selected card, the name and BUY are the three brightest things; other cards have cream names. Composed: every card's name is gold, so the selected card stands out by its glow alone, and BUY is the only large thing. Rebuild: cream names, gold on the selected card.

S12. [B] Description lines in the weapon preview. Painted about 13 pt serif, centred, two lines; composed 14 pt sans at the right of the medallion, three lines. Rebuild with A4. Need: none if `body` stays sans by LR241; say so if serif is ruled.

## C. Trim (crest, dividers, pills, icons, picture tiles, frames)

T1. [B] Crest and divider on the title. Composed has none. Need: `chrome.header(crest=True)`; kit has `seal`, `panel.crest`, `divider`.

T2. [B] Dividers with a diamond: under the preview's name, under each card's name, above BUY's pane. Composed has none. Need: `w.divider` in cards and the pane.

T3. [K] Plinth. Painted round stone plinth with a gold rim under every look and banner. Kit lacks `plinth`; composed shows the purple PLINTH placeholder.

T4. [K] Turn arrows. Painted curved gold arrows. Kit lacks `icon.turn_left`, `icon.turn_right` in gold; composed uses the small pale arrow on `button.iconbox`.

T5. [K] Medallion. Painted ring with four star points, a laurel and a parchment disc. Kit's `ring.medallion` is a plain gold ring on black.

T6. [B] Frames. Painted: heavy riveted iron frames with corner plates round the header, preview, stock and bottom pane; cards in a thin line frame with corner rivets; the selected card with a bright gold rim and glow. Composed: thin double-line frames, no outer frame round the stock or the bottom pane. Need: `panel.frame` round each pane; the shared card frame of G2R-13.

T7. [B] Tab plates. Painted rectangular riveted iron plates; the selected one hammered amber. Composed eight-cornered plates; selected flat yellow. Plan line 501 says the selected plate has no rivets (R for that one point). Need: kit `tab` face (K if the lead's kit list takes it).

T8. [K] Button face. Painted hammered amber with a dark edge; kit `button.gold` is flat yellow (STATED LOOK.md, kit row).

T9. [R] Locked cards. Painted: full colour, a padlock about 24 pt at the left of the lock line, white words. Composed: card greyed, small corner padlock, dim words. STATED G2R-2 point 5 (locked look on cards). The reference disagrees with the ruling; if the lead lets the painted form stand for the Store I rebuild it (padlock in the status row, full colour).

T10. [B] ACHIEVEMENT in gold capitals over its line on the card. Composed: grey on a greyed card. Follows T9.

T11. [B] Coin. Painted a stack of three coins; composed one small coin pair. Need: `icon.coin` at the role's size (kit has it).

T12. [B] Scroll bar on the iPad and computer. Painted a framed track with an arrow cap at each end and a gold thumb; none on the upright phone, where nothing is cut. Composed a bare thin bar. Need: `w.Scroll` drawing `scroll.track` and `scroll.thumb` with caps.

T13. [K] Banner and card frame art. `Crimson Standard` and `Standard Frame` show an ART placeholder; the painted sheets show both. The card frame's preview is painted with a sword on parchment inside it; composed shows it empty.

T14. [B] Background. Painted near black behind the panes; composed a lit leather texture that makes every frame look faint. Need: the screen ground of G2R-13, or `scr.ground('dark')`.

## Moments and shapes with no reference

- item_owned, item_short_gold: UI75 m2's design (Armour); the bottom pane holds OWNED or `Need 239 more gold.` centred in BUY's place.
- weapons_found_none, new_badge: UI75 m1's design (Weapons).
- stock_scrolled, preview_turned: UI75 m3's and m2's design.
- text_size_125, text_size_150 (upright phone): UI75-3 m2's design, the stock giving the room (M55).
- focus_tab_stock_buy: UI75-1 m1's design with the focus ring.

## Counts

B 29, K 5, C 4, R 3, F 2. Total 43 (counted from the lines above).

## G2R-13 Part 1: what each line is built with

Written 10:26 PM MT, Mon Nov 30, 2026, from `g2/RULINGS-G2.md` "G2R-13, Part 1" and its corrections of 10:27 PM MT. STATED: every size below is the ruling's, in the order upright phone, sideways phone, iPad, computer (pt; computer px); `w` is a working number. I build with the named values (`S.size(...)`, the button kinds), not typed numbers. Nothing here is built yet; no picture is made until the lead's order (point 47).

Letters that change: T9 goes from R to B (point 30 re-rules G2R-2 point 5). S8 keeps its R for the painted two-line labels and is rebuilt to one line (correction 13, the lead's answer of 10:36 PM MT to my mail); I count it B, since the composed tabs change. Counts after Part 1: B 31, K 5, C 4, R 1, F 2. Total 43.

| Line | Letter | Part and size | Point |
| --- | --- | --- | --- |
| A1 | B | `chrome.header`, crest form: iron plate 72, 52, 96 w, 128 w high; seal 30, 30, 40 w, 56 w astride the top edge; STORE in `title` 28, 28, 48 w, 72 w, gold capitals, centred, steps 1.0, 0.86, 0.72; rule with a diamond under it; Back box 48, 48, 64 w, 72; wallet plate 34, 34, 46 w, 64 w with its figure in `number`. Sideways phone: the short form, seal at the word's left, no rule (the painted sideways crest over the word is R by point 24). | 23, 24, 25, table 13 |
| A2 | F | Stays F. How the 34 pt the header takes is found: OPEN 1 and 2. | 23, G2R-11 |
| A3 | F | Stays F: panes scaled to the safe box, x 59 to 793. | 1 |
| A4 | B | Medallion centred (`ring.medallion`, STAND-IN, K at T5), words centred under it: description and pool note in `small` 14, 14, 18, 26, Vollkorn Medium; name in `head`. Upright room: OPEN 4. | 6, 7, 41 |
| A5 | B | Name in `head` 24, 24, 40, 55, gold, centred, between divider ends. BUY as `main`: plate and word 56 / 32, 52 / 30, 80 / 38, 102 / 56, full width on the upright phone. Coin and price on the plate: OPEN 3. On the sideways phone, iPad and computer the name and BUY stand inside the preview's frame. | 13, 18, correction 1 |
| A6 | B | Two whole rows of two picture tiles in view; card 110 pt high on the upright phone (OPEN 1; painted 120). | 29 |
| A7 | B | One frame: figure on the plinth (K at T3), turn arrows at its sides, name in `head`, BUY as `main` 52 / 30. | 13, 29 |
| A8 | B | Two columns on every shape. Card name `name` 18, 18, 26, 42; price `number` 18, 18, 24, 38. My three and four columns fall (point 2). | 2, 7, 29 |
| A9 | B | `w.card` as a picture tile: one thin rim, the picture to the rim less half of `S.pad_s`, name centred in `name`, `divider` with a diamond, status line (coin and `number`; OWNED and the lock line in `small` Bold). Two-line names: OPEN 5. | 6, 7, 29 |
| A10 | B | `w.section_head(form='pill')`: `Found weapons` in `section` 16, 16, 26, 39, cream, mixed case, on an iron pill 24, 22, 40, 47 high with two rivets, on the top rail of its own box. The pool note moves into the preview (A4). The wide shapes' painted bar gives way to the one pill form (point 3). | 33, 3 |
| A11 | B | Turn arrows drawn free at the plinth's sides, touch box 48 by 48 kept and not drawn; kit arrow STAND-IN (K at T4). | 1 |
| A12 | R | Stays R (M25). | none |
| A13 | B | Locked item selected: name in `head` centred, padlock and lock line centred in BUY's place in `small` Bold; the figure in full colour. | 30 |
| A14, A15, A16, A17 | C | Stay C. A16: OPEN 6. | 1 |
| S1 | B | `main` 56 / 32, 52 / 30, 80 / 38, 102 / 56; word steps 1.0, 0.85, 0.72, 0.61. | 13, 14, 18 |
| S2 | B | `head` 24, 24, 40, 55. | 7 |
| S3 | B | Price `number` 18, 18, 24, 38 with `icon.coin` at the figure's height; OWNED in `small` Bold 14, 14, 18, 26. | 6, 7 |
| S4 | B | `name` 18, 18, 26, 42. | 7, 12 |
| S5 | B | Picture to the rim less half of `S.pad_s`. | 29 |
| S6 | B | Figure sized to the frame over the plinth. No size is ruled; I take the frame's height less the name and BUY. | 1 |
| S7 | B | With A4; OPEN 4. | 1 |
| S8 | R and B | Answered 10:36 PM MT (correction 13). `tab` 52 / 18, 52 / 18, 60 / 26, 72 / 35, one size for the whole set. Upright phone: two rows of three, the columns lined up and as wide as their widest word asks, all six at 15 on one line (MEASURED: 77.0 + 110.3 + 108.3 of words, 48 of side room, 16 of gaps: 359.6 of 361 pt). Sideways phone: six in one row at 18 (708 of 734). iPad: six in one row at 26 (950 of 976). The painted two-line labels on the iPad and sideways phone differ under R; the composed two-line labels on the upright phone are B. | 13, 17, corrections 5 and 13 |
| S9 | B | `tab` 72 / 35 on the computer, 60 / 26 on the iPad. | 13 |
| S10 | B | With A1. | 23 |
| S11 | B | Unselected cards' names cream, the selected card's gold with the gold rim and glow. | 29 |
| S12 | B | `small`, Vollkorn Medium, centred, no last word alone. | 6, 41 |
| T1 | B | With A1. | 23 |
| T2 | B | Kit `divider` under the preview's name and in each card; over BUY's pane on the upright phone. | 29, 1 |
| T3, T4, T5, T8, T13 | K | Stay K; each stands in and its layout says `STAND-IN`. | 1, 44 |
| T6 | B | Frames: the panel frame at its new slice of about 29 pt; cards with one thin rim; selected: gold rim and glow. The heavier painted corner plates are the kit's to repaint. | 29, 43, 44 |
| T7 | B | Kit `tab` plates stand in until repainted; the selected plate without rivets (plan line 501). | 44 |
| T9 | B (was R) | Locked card: full colour, the padlock at the card's foot beside the lock line, a light dim of the tile's ground at most. | 30 |
| T10 | B | ACHIEVEMENT in gold capitals in `small` Bold over its line. | 30, 7 |
| T11 | B | `icon.coin` at the figure's height. | 7 |
| T12 | B | `scroll.track` and `scroll.thumb` on the iPad and computer; none where nothing is cut. | 1 |
| T14 | B | No point names the screen's ground. I ask the library for the dark ground the painting shows behind the panes. | 1 |

Moments with no reference (point 5): item_owned, item_short_gold, weapons_found_none, new_badge, stock_scrolled, preview_turned, text_size_125, text_size_150, focus_tab_stock_buy are laid by the tables in the arrangement of the painted tab of the same kind; their sheets say `no reference`. text_size_125 and text_size_150 get a picture only if a cure changes the arrangement (point 48).

### My PROPOSALS after Part 1 (point 2)

Fall:
- Three columns on the iPad and sideways phone, four on the computer, small cards (PROPOSAL 4 in part, and the three-column proposal of 9:43 PM MT). Two columns, as painted.
- The locked look of G2R-2 point 5 on cards (greyed, corner padlock, cream name; PROPOSAL 15). Point 30 stands in its place.
- The medallion at the left with the words at its right, and no name in the preview on the wide shapes. Centred, as painted.
- The tab labels on two lines in equal tabs (by LR244). Correction 13: one line, columns by their widest word; two lines stay only as the last cure.

Stay withdrawn: 1 (the found note under the heading), 2 (the price under the name, BUY alone).

Do not depart from the painting, kept: the key legend (M25); the stock scrolled no further than shows the selected card; the hoof on the plinth; NEW badges; the focus moment; the selection on weapons_found_none.

Wait on an answer: 3 (the short gold line in BUY's place; OPEN 3); a card as high as its words need (OPEN 5).

Kept only as cures at Text size 125% and 150%, to be counted again after the rebuild (point 11, G2R-5): 5 (one column of row cards at the largest size), 6 (the sideways pane's widths at larger text).
