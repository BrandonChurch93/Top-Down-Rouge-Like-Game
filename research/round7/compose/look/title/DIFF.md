# Title: reference beside composed

Written by /root/title_layout_writer, Mon Nov 30 2026, 9:31 PM MT.

Sheets (all opened): `out/title/look/<moment>_<shape>.jpg`, 11 sheets: `first_ride` upright and sideways; `returning_main` upright and sideways; `returning_resume` on four shapes; `first_ride_starting` computer, iPad, sideways.

How the numbers are labelled. Composed numbers are MEASURED (from `out/title/*_measures.json`). Reference numbers marked `about` are read off the sheet by eye and its scale (1.282 px per pt on phones, 0.836 iPad, 0.515 computer): good to about 3 pt on phones, 6 pt on the computer. The RIDE numbers are the lead's measure. The measurers' sizes replace mine when they come.

Letters: R a ruling says so. F a floor cannot be held otherwise. C the plan corrects the painting's content. K the kit lacks the piece. B to be rebuilt to the reference.

## Arrangement

- T1 [F] Upright, every moment: the gear stands at about y 12 pt in the painting; mine at y 60. The upright phone's design box starts at y 60 (MEASURED: `design_box [16, 60, 377, 818]`), the safe area under the clock and camera. Everything at the top is about 45 pt lower for the same cause.
- T2 [B] Upright `returning_resume`: the painted lettering rises to the very top with the gear beside its crest, which gives the rider and the card their room. Mine keeps the lettering under the whole gear row, and pays for it with a small rider.
- T3 [B] Upright `first_ride`, `returning_main`: the painted button is about 330 wide, inset about 30 pt each side, its foot about 70 pt over the bottom edge. Mine is 361 wide, its foot 50 pt over the edge (box `[16, 746, 361, 56]`).
- T4 [B] Sideways, every moment: painted lettering top left, the button (or the card and MAIN MENU) under it in the left 40%, the rider filling the right 60%, gear top right. Mine: lettering over a small rider at the right, button at the bottom left, the top left empty.
- T5 [B] iPad `returning_resume`: the painted card and MAIN MENU start close under the lettering and fill the left side to the foot. Mine sits at the foot with an empty band of about 150 pt over it.
- T6 [B] `first_ride_starting` (computer, iPad, sideways): the painting shows the run (Keep Level 1 floor, the HUD at 00:00, the small rider at the centre) with the Title painting as a ghost over it; no lettering, no gear, no RIDE. Mine shows the Title whole with RIDE pressed (my proposal of record). Plan line `SCREENS-menus.md:476` asks for the cross-fade `rather than dimming the Title button`. The painting's way also ends my objection (Pause over the gear): the gear is gone by then.
- T7 [B] The rider. In the painting he is large on every shape and the card may cover the ground under him. Mine shrinks him to fit the room left: upright `returning_resume` about 168 pt wide against about 300; sideways about 300 against about 450.
- T8 [K] The rider's weapon: painted Greatsword; mine the lance placeholder. The Greatsword rider is owed art (`SCREENS-menus.md:477`).
- T9 [K] The backdrop: painted keep at sunset; mine the marked placeholder `ART OWED: Title painting`. No clean Title painting exists on any shape.

## Size and weight

- T10 [B] RIDE, upright: painted plate 331 by 86 pt, capitals 36.6 pt (lead's measure). Mine 361 by 56, word 19 pt (capitals 12.8).
- T11 [B] MAIN MENU as the gold button (`returning_main`): painted about 328 by 88, capitals about 28 pt on the upright phone; about 294 by 66, capitals about 22 on the sideways phone. Mine 361 by 56 and 368 by 52, word 19 pt.
- T12 [B] MAIN MENU as the iron button under the card: painted about 75 pt high, capitals about 22. Mine 52 high, word 17 pt (capitals 11.5).
- T13 [B] Resume card words: painted RESUME capitals about 23 pt, lines in bold serif, capitals about 13. Mine RESUME 22 pt (capitals 14.9), land 18 pt serif, level and time 14 pt sans (capitals 10.0).
- T14 [B] Resume card picture: painted about 111 by 91 pt in a cut-corner frame with a rule beside it. Mine 62 square, plain.
- T15 [B] Resume card strip, upright: painted two rows of six tiles, about 47 to 52 pt, touching. Mine 35 pt slots set apart.
- T16 [B] Lettering width: sideways about 256 pt painted, mine 223; iPad about 466, mine 279; computer about 573, mine 390. Upright is a match (about 312 painted, 334.5 mine).
- T17 [B] Gear box: painted about 53 (upright), 70 (sideways), 75 (iPad), 120 (computer). Mine 48, 48, 48, 67.

## Trim

- T18 [K] The crest: painted slim dark-gold sprigs with single leaves and an eight-point star on the seal. Mine thick bright laurels and a plain seal (the kit's crest piece).
- T19 [B] The rule under the lettering: painted as long as the word, with a four-point star. Mine about 43% of the word, with a diamond.
- T20 [B] Resume card face: painted gold hammered face, rivets, cut corners, dark ink. Mine a dark face in a gold frame, pale ink.
- T21 [C] Rank marks: painted one to three small stars. The plan has five ranks; LR305 and M2 (LR379) ask five pips. The count stays; the look moves by T22.
- T22 [B] Where the rank marks stand: painted inside the tile's foot, gold, small. Mine a row of five diamonds under the slot, outside it.
- T23 [R] Card strip on computer and iPad: painted two rows of six icons, no names. Mine four rows of three named slots: M2 (LR379), as LR305 (names, two rows of three per kind, slots 110 pt or more).
- T24 [R] The lettering's face: painted bevelled letters with a dark edge. Mine the display face in gold: M1 (LR378), the lettering is a stand-in set by code.
- T25 [R] The words `ART OWED: Title painting` on the picture: the placeholder rule of `g2/COMMON.md`.

## Rebuild (one line per B)

- T2: let the crest rise into the gear row when a card is on the view (the gear clears the right sprig); needs the crest's true drawn box from the library.
- T3: button width and foot from G2R-13's numbers; no library need.
- T4: sideways: lettering box top left, the action stack under it, rider room the whole right side; no library need beyond the sizes.
- T5: iPad: the stack starts under the lettering and grows with the new sizes; the empty band goes by itself.
- T6: lay the run's first frame under the painting layer at part strength, and drop lettering, gear and RIDE; needs the run half's `teach_ride` layout as a layer I may call (from /root/hud_layout_writer or the library), and the painting.
- T7: the rider keeps one size per shape, set from the painting; the card overlaps the ground under him. Needs a ruling that the card may cover the rider's ground, since he is his own layer (M5, M7).
- T10, T11, T12: button height and word size per role per shape from G2R-13; needs the gold and iron pieces at the new heights (86 and 75 pt) with rivets (G2R-5).
- T13: card text styles from G2R-13: a bold serif line style for land, level and time.
- T14: needs a framed picture tile with cut corners in the library (`w.picture_tile`), about 111 by 91 on phones.
- T15: needs a touching tile strip in the library (one shared strip part; the Pause and Loadout strips want the same).
- T16: lettering size per shape from G2R-13's title banner.
- T17: gear size per shape from G2R-13; needs `button.iconbox` at those sizes.
- T19: lengthen the rule to the word's width in `_title_parts.py`; the four-point star is a library glyph.
- T20: needs a gold card face in the library (`card.gold`: hammered face, rivets, cut corners, dark ink styles; the kit has `fill.goldleaf` and `card.frame.gold` to build it from).
- T22: needs a slot piece that carries the rank marks in its foot (the kit has `pips.star.filled`).

## Shapes and moments with no reference

- `first_ride`, `returning_main` on computer and iPad: I carry over UI67-1 and UI67-2 m3 (`returning_resume`) of the same shape: lettering place and size, the gold button where the card's head stands.
- `first_ride_starting` upright: UI67-4 m4 (the run under the ghost), on the upright shape.
- `focus_ride`: `first_ride` with the kit's focus ring.
- `returning_unreadable`: `returning_resume` with the dark card of N15 in the card's place and size.
- `first_ride_cannot_save`: `first_ride` with the banner of rule BN (M3).

## Count

R 3, F 1, C 1, K 3, B 17.

## After G2R-13 Part 1 (added 10:23 PM MT): what each B is built with

Points are those of `g2/RULINGS-G2.md`, G2R-13 Part 1. Sizes in the order upright phone, sideways phone, iPad, computer; `w` as the table marks it. I build with the named values, not typed numbers (the lead's point 5). `OPEN n` is a line of `OPEN.md` in this folder.

- T2: the crest as wide as the word (point 21); its place by Part 2 (point 27), OPEN 1.
- T3, T10: RIDE as the Title's own `hero`, plate and word 86 / 54, 64 / 44, 100 / 64 w, 162 / 80 (point 13), the word by the ladder of point 14, its room rivet to rivet (point 15); about 331 wide on the upright phone.
- T11: the gold MAIN MENU the same, if Part 2 names it (point 18), OPEN 4.
- T12: MAIN MENU under the card as `second`, 52 / 28, 48 / 24, 68 / 30, 96 / 45 (point 13), OPEN 5.
- T4: the sideways arrangement of the painting, OPEN 2.
- T5: the iPad's own scale (point 12): the stack grows and the band closes.
- T6: the run's first frame under the painting's ghost, OPEN 11.
- T7: the painting's rider size on each shape; the card lies over his ground (point 1).
- T13: every word Vollkorn Bold (point 6). RESUME in `head` 24, 24, 40, 55; the land in `name` 18, 18, 26, 42; level and time in `body` 16, 16, 20, 28 (point 7).
- T14: the picture as point 29's tile (one thin rim, the picture to the rim), OPEN 7 for its size.
- T15, T22: `w.build_strip(large=True)`, form (e): two rows of six, slots 42, 36, 50, 60 w, the held ranks inside each slot at its foot (point 32).
- T16: the lettering's size, OPEN 1.
- T17: gear 48, 48, 64 w, 72 (point 13). The painted gear is larger; the table stands (point 3).
- T19: the rule as long as the word, with the kit's diamond (point 20); the four-point star is K.
- T20: the gold face, OPEN 7.

## My proposals after point 2

Fall:
- the lettering over the rider at the right, and the action at the foot, on the sideways phone (T4);
- RIDE pressed as the first frame of the fade (T6).

Stand:
- the painting as a marked placeholder with the rider as his own layer (K; M5, M7);
- MAIN MENU gold alone, iron under a card (painted so);
- the card's strip as icons with ranks and no names (painted so; M2 is OPEN 6);
- the dark card of N15 (no painting).

## After P2C-81 and the fifth and seventh stamps (written 6:09 AM MT, Tue Dec 1; pictures at Text size 100% on the four shapes, every sheet opened by me)

This section stands in the place of the one written at 4:06 AM MT. Sizes in the order upright phone, sideways phone, iPad, computer. MEASURED: from the tool's measures files or my no-render count, as said. SEEN: on a sheet I opened. Letters: R a ruling says so; F a floor cannot be held otherwise; C the plan corrects the painting's content; K the kit lacks the piece (STAND-IN); B built to the reference.

Pictures: 28 (7 moments by 4 shapes), made again at 6:00 to 6:04 AM MT, all PASS in the tool. Sheets: 11 in this folder, made again at 6:08 AM MT.

What changed since 4:06 AM: the lettering's height is asked of the library by the width it has (`w.lettering_h(S, form, w=LOGO, width=)`, fifth stamp). MEASURED (no-render count, 5:55 AM MT): the word stands at 48, 43.5, 90, 103 at 100%, and the lettering's box is as high as the mark asks (113.5, 98.5, 216, 271 by the library's note; 111, 87, 180, 245.5 before). One view changed by it: the sideways `returning_resume` lost its crest at 100% (the line under Arrangement marked `new since the fifth stamp`). P2C-81 names nothing on the Title.

Arrangement:
- B: upright: lettering at the top of the design box, rider whole and centred between the lettering and the first action, RIDE or the card and MAIN MENU at the foot. Wide shapes: lettering over the column at the left, rider at the right; on the iPad the lettering spans the page. SEEN on `first_ride_upright_phone.jpg`, `returning_resume_upright_phone.jpg`, `returning_resume_sideways_phone.jpg`, `returning_resume_ipad.jpg`, `returning_resume_computer.jpg`.
- F: upright: the lettering stands under the gear's row (design box top y 60); the painting sets it beside the gear, higher. The gear's 44 pt target and its gap are kept clear.
- R (P2-45, PROPOSAL for the order): the lettering gives way before any control: whole, compact, the word alone; then the column scrolls. MEASURED at 100%: the lettering stands with its crest in every moment on every shape but one, and no column scrolls.
- F (new since the fifth stamp): sideways `returning_resume` at 100% stands as the word alone. MEASURED: the card 195 and MAIN MENU 52 with a gap of 8 ask 255 pt; under the lettering with its crest (98.5 high at its painted width 305) the column is 250.5, a lack of 4.5; under the word alone it is 296.5. SEEN on `returning_resume_sideways_phone.jpg`: the painting keeps crest and rule over a card lower than mine (mine is at the table's sizes). Not built, to the lead: the lettering with its crest at about 291 of its 305 pt would hold.
- F: at 150% the sideways `returning_unreadable` and the iPad `returning_resume` also stand as the word alone, and the sideways `returning_resume` scrolls.
- B (title 11): `first_ride_starting` is the run's first frame with the Title's painting and rider at 0.33 over the field and under the HUD's readouts (G2R-13 point 35's place for a dim layer). PROPOSAL: the share 0.33.
- K: the first frame is drawn with no sample hit numbers (`damage_numbers` off); the painting shows no hit and no foe at 00:00. Owed by the HUD: a first-frame field with no foes and no hits. SEEN on the three sheets: foes stand on mine. STAND-IN.
- R (N15): a run this build cannot read shows the dark card with its reason; no painting.

Size and weight:
- K: the rider is the catalogue's cut-out with a lance at 0.76 of the screen's width on the upright phone (298 by 204) and 0.86 of his region on the wide shapes (410 by 281, 456 by 312, 908 by 622); the painted rider with cloak and Greatsword spans about 0.95 of the upright width. PROPOSAL: the two shares. STAND-IN until the art.
- F (PROPOSAL): where a banner or a larger Text size leaves the rider less room he is made smaller, whole, never under 0.5 of his size; under that he is left out on the upright phone. MEASURED: sideways `first_ride_cannot_save` 338 by 232; upright `returning_resume` at 150% 227 by 156. A card never cuts him.
- B: the Resume card (title 7, P2-19): RESUME in `display2` upright and `head` elsewhere, three lines, two rows of six tiles with pips. SEEN near the painted size on the upright sheet.

Trim:
- K: the lettering is the kit's word set by `w.lettering(width=)`; the redraw is owed (TW). STAND-IN.
- K: the Title painting is a marked box (`ART OWED: Title painting`). STAND-IN.
- K: the land picture on the card is the catalogue's field tile, not the painted Keep. STAND-IN.

Count (no-render, 5:53 AM MT): exit 0 at 100%, 125%, 150%; `--longest` clean in all 28 files at each size. The measures files named `_t125` and `_t150` in `out/title/` are of the layouts of Mon Nov 30, about 8:20 PM MT (their file times); their pictures were deleted then, and no picture at those sizes was made of the Title since.

## B2, pass 1 (5:01 PM MT, Tue Dec 1, 2026, clock read)

Ended by the kit, SEEN in the pictures of pass 1:
- T18 is ended for the part: the crest is the kit's `panel.crest` with `seal` and `seal.star.wax`, the star stands on the seal. Whether the sprigs are as slim as the painted ones is Brandon's look.
- T20 is ended: the Resume card wears `panel.gold` with dark ink; the line `a dark face in a gold frame, pale ink` holds no more. The face is a flat orange, not hammered: the part's art.
- The Trim line on the lettering, the painting and the land picture hold: STAND-IN, three of the five of `RULES.md`.

New in B2: the pins of `first_ride_starting` and their proof on eight windows; the `well` fill without its `box`; see `RULES.md`, `Seen in pass 1`. Counts: `RULES.md`, `Moments and counts`.

## At the ready line of round 4 (written 5:56 AM MT, Wed Dec 2, 2026, clock read; stamp 24b, release 6; counted, not drawn; the sheets named at this file's head are of their own dates)

What differs from the reference since B2, each with its letter. The rules in words and the counts are in `RULES.md`.

- R: the crest stands clear above the word on every shape; where the height does not hold both, the seal alone (P2C-147 (e)); on the sideways phone with the Resume card the word steps down one size (sheet item 106).
- R: where the column does not hold at a Text size the Resume card gives way before anything scrolls: its slots, then its picture (P2C-153 (b)).
- R: the card's land name takes the lines of its own words (the lead, 2:57 AM MT, Dec 2).
- R: nothing of the Resume card lies on a rivet of `panel.gold` (the draft take, a stand-in): side pad 28.5 pt, 29.5 px on the computer, against the painting's narrower margin (the lead, 2:57 and 5:00 AM MT, Dec 2).
- F: on the iPad at 125% and 150% the rule under the word keeps clear of the letters' drawn reach (round 3's cure).
- K: the rule under the word is drawn at its art's aspect (1393 by 211 px), so about 119 pt wide in a box of 335 on the upright phone, against the painting's rule of about 0.9 of the word. A known item (`RULES.md`, `Known items`).
- K: at 125% and 150% the Resume card takes five lines where 100% holds three, and the knight, the strip, the land's picture or the crest give way for it (5 pictures). A known item; its cure is the air of the studs (P2C-194 (c) and (e)).
- K: the banner breaks as `Progress cannot be` and `saved` on the upright phone at 150%. A known item.
- K: the unreadable row's sentence ends with `resumed.` alone on a fourth line (3 pictures). A known item by the lead's ruling of 8:05 AM MT; its cure is the pairing of P2C-194 (e) (10).
