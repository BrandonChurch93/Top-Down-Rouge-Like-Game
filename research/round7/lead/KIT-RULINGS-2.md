# Kit rulings 2: the cutter's gaps 1 to 26, picks 1 to 54, the eleven questions of 4:33 AM

Written by the lead (Project Planner), Mon Nov 30, 2026, 12:05 to 12:40 PM MT. Every line is my ruling under Brandon's words of about 12:30 AM MT, Nov 30 ("any decisions that come up? Let's go with your best recommendation. Just make sure you actually think it through and make the right decision. Remember the easiest fastest option isn't always the best."). None is Brandon's own word. Labels: MEASURED (by the one named), STATED, UNKNOWN, PROPOSAL (mine, a start value until its proof is run).

LR numbers are given when these enter LEAD-RULINGS at the next push. Until then: KG = gap, KP = pick, KQ = question.

Three rules run through all of it:

- A line judges only with a proof (LR229 (1)). Every number below marked "start" is a start value: it judges once its must-pass and must-fail cases are run and written down.
- What a player can see at the size a screen draws the piece decides. A number that does not follow what readers see is a screen, not a judge.
- Code cleans a cut and lays marks; code never redraws a body. Paint is not changed to satisfy a number that no reader sees.

## Part 1. The four rulings asked for first (mail of 10:00 AM, 6e)

### KG22. The dark test of check 3 gets a chroma floor

Ruling: in the dark half only, a pixel counts when the existing conditions hold (alpha above 0, hue within 18 degrees of the key, saturation 141 of 255 or more, value 8 to 76, within 4 px of the nearest clear pixel) and its CIELAB chroma C*ab is 8 or more (start). The bright half does not change. Paint is not touched and the edge way is not stretched to 4 px.

Why: HSV saturation is not a measure of colour near black: (9, 2, 7) reads S 198 of 255 and is black to the eye. MEASURED by me (sRGB to CIELAB, D65, 12:06 PM MT): the eleven recorded pixels read L* 0.51 to 1.87 and C* 2.14 to 5.05; the fault the test was made for, the silhouette line (56, 5, 57), reads L* 10.9, C* 37.2; the key (251, 12, 250) mixed into black reads C* 4.9 at 4%, 7.3 at 6%, 10.9 at 8%, 15.3 at 10%. The rule the test serves is that no pink edge reaches a screen. A pixel at L* under 2 cannot read as pink. The other choice, recovering colour 4 px deep, would repaint the outline's own near-black, which is the painter's work.

Proof before it judges: (1) must pass: the eleven pixels on record, and K29 plaque take 1's fifty read again and reported (their range by channel gives C* 2.8 to 7.0; a pixel at (18, 2, 20) would read 9.9 and fail, which is right if one exists). (2) must fail: the (56, 5, 57) line on button.iron and panel.frame of the pilot; a planted pair at C* 10 and 12. (3) one blind card at phone size, 1:1, on parchment and on dark iron: the piece clean; with a planted 40 px row at C* 7.5; with a row at C* 38. A proved seat must find the 38 row. If any proved seat finds the 7.5 row, the floor drops to 5.5 and the card is read again.

Effect once proved: the dark-pixel faults of K09A take 3 (stat plate), K29 plaque take 2, K09's unselected chip, K13a's gold button, K15's unselected tab, K21's iron frame (take 1) and oak frame, and K22's stone frame clear. Nothing is painted again for a dark pixel under the floor. KP40 and KP44 stand; take 4 of K09A stays a kept take.

### KG15. The support window guards the cap finder; it does not judge

Ruling: a cap candidate wider than the stock window (0.085 of the length plus 0.14 of the height) is scored when the left and right candidates agree within 2 px and the plain run between them is at least the run asked. The cap used is the wider candidate rounded up by at most 5% plus 2 px, the same at both ends. Where the order's words name an end length, the window is the larger of the stock window and the named length plus 5% plus 2 px.

Why: the two fractions have no written reason (STATED by the cutter). The window exists so that a wrong cap, found on a mark in the run, is not sliced. A piece whose two ends agree and whose run is long enough is not that case.

Proof: a planted rivet at 0.2 of the length must still give UNKNOWN or a fail, not a cap.

Effect: K29 take 1 plate.pointed passes with 100 px caps (KP38). K17A take 1's escape track is scored at 92 px and fails on check 11's reading and its end shape; K17C is its second try (KP36, KP51).

### KG11. Check 4 for a border: one depth, and the run is judged by the lay

Ruling: one depth everywhere, the stock depth, because the lay slices and scales by it. The rib depth is printed as a reading. 9.25 is the order's geometry ((720 - 2 x 64) / 64), not a line a player can see. A border's rail passes check 4 when (a) its plain span holds no mark, and (b) the real lay at the widest use on any shape needs no more edge repeats than a rail of the asked run would need. A rail whose plain span is shorter than its own depth times 4 fails outright (start).

Why: what the run length buys is fewer joins. A rail at 8.97 that lays the widest use with the same number of joins as one at 9.25 is the same picture.

Effect (my arithmetic on the cutter's numbers, to be read again by the cutter with the real lay): K21's oak frame passes on all four rails; K22 and K23's gold, stone and leather rails (8.2 to 8.8) pass; the bone frame's 3.066 rail fails and bone stays at take 1's rails (KP16). K06's thin left rail (11 px plain of a 29 px band) fails: there is a mark in its span (KP25).

### KP42. What "passed" means: three bins

Ruling: confirmed, with three bins and not two. Passed. Shown with a fault. Not yet judged. A count is not an approval, and only Brandon approves a look.

A plate, track or fixed piece is passed when every row that applies to it passes at its standing take, with a second cut where one is named, under the rulings of this file.

A frame is passed when: checks 1, 2, 3, 6, 7 and 8 pass; check 4 passes as KG11 says; and the frame, laid by the real compose tool at its narrowest and its widest use on the four shapes, is read blind at 1:1 by two proved seats with no "sure" mark within 15 px of a made join. One "unsure" within 15 px is a tie and goes to a third seat. Corner paint difference is a reading with no gate (KQ9).

Not yet judged: a row the stock cutter cannot score and no proved seat has read. It is never counted with the faults and never with the passes.

Filing (KP15): `references/kit/parts/` takes every piece at its standing take, each with a status line in the parts data: `passed`, `fault` (the fault's words beside it), or `not judged`. Why: the screens must be composed from the whole kit, and a fault is best judged in its place on a screen. A composed screen prints under it every part it uses that is not `passed`. No screen is called final while it uses one.

## Part 2. The other gaps

- KG1 (check 3, edge colour): the edge way is part of the standard cut. A visible key-colour pixel within 2 px of the outline takes its colour from the nearest solid pixel of its own piece; alpha is never raised; a deeper key-colour pixel still fails; the frozen cutter's reading is kept beside it; the planted 4 px patch must still fail. Why: this is what game texture pipelines do to stop fringes (edge colour extended from the nearest opaque pixel), and a second painting returns the same blended edge. KP8 confirmed; KP7 confirmed: K13a take 3 needs no further edit.
- KG2 (check 1, corner spread): the spread is a screen. 4 levels or less passes. Over 4, the sheet is cut twice, as it is and with the background set flat to the mean key, and passes when no alpha pixel of any piece differs. Must-fail control: a planted 12-level ramp across the sheet that moves at least one alpha pixel. K13a take 3 (spread 5, zero alpha pixels change) passes check 1.
- KG3 (check 2, islands): an island of 4 px or fewer that lies more than 8 px from every piece is dropped by the cut, counted, and listed with its place and colour. More than 12 such islands on a sheet fails the sheet as dirty (start). An island over 4 px, or within 8 px of a piece, fails as now: it may be part of a piece. Controls: a planted 5 px island must fail; a planted 1 px island 6 px from a piece must fail; a planted 1 px island at 20 px must drop and be listed. K24's single pixel: dropped and listed if it is more than 8 px from the nearest node (KP12 closed by this).
- KG4 (check 11): its number is a screen. 2 dE or less passes without a reading. Over 2: the first remedy (the slice moved into the plain run), then blind seats at phone size with controls. The blind reading judges. KP1 confirmed.
- KG5 and KG20 (the way after two tries, for a border): the order changes. First the painted edges laid as painted (way 4), joined by R4: both ends of a rail start at their corner's own pixels, the length is made up in the middle, the lay searches for the fold with the least to see and joins copies by a short cross-fade with no flip. Why: a seamless tile made from the piece's own paint is the standard way to lay a textured border, and it keeps the material. Way 3 is used for a border only when its grain comes from the same material as the rail; the iron floor's grain is never laid into gold, stone, leather, bone or oak (MEASURED by knight_builder_b: check 10 over on every such border). R3 is not carried forward (KP3). KP4 confirmed. If R4 is still found by proved seats on a rail, that rail is painted again longer, alone on its own picture, before any other way.
- KG6 (R1 by data): the floor's inset and the inner shadow are design numbers and do not follow the slice. They stay 10.5 pt and 31.5 pt for `panel.frame`. The compose tool will take them as their own values in the part's entry; I order that change from the tool's builder today. Until it lands, the two-line change is the reference picture.
- KG7 (the crest's pressed mark): the seal is painted blank, as K24 did. The mark is laid by code as a press (the icon in a darker crimson with a thin light edge on its lower right, so it sits in the wax under the upper-left light). It is one emblem on every panel: the main shape of the app icon, drawn as a one-colour icon with the icons of section 3. The app icon is still Brandon's to look at (UI55-1 beside UI9-4), so the emblem is one file and follows his pick. Why: a wax seal with no impression reads unfinished; a painted symbol breaks the no-symbols rule and cannot be changed; one emblem ties the panels to the icon and the title.
- KG8 (names): names are bound by the painter's stated order on the sheet, never by size; the record prints the binding. Confirmed.
- KG9 (shape of a fixed piece) and KP13, KP23: shape is judged against the box the screen draws, not against the paint order. A fixed piece passes when its width to height is within 15% of its drawn box at every use (start), or when its part is marked `box follows the piece` in the parts data (the caps of K26, the nodes, the pips, the dash, the icons); then the layout takes the measured ratio. The dash (477 x 223, 2.14 to 1, drawn about 10 x 4) follows the piece: 8.6 x 4 pt. K26's wide cap and pill follow the piece.
- KG10 (the floor's repeat): closed by the measure. The reader's report stays in the record.
- KG12 (band width): a band's width is a reading. The parts data carries the measured band and the measured hole, and the layout clips to the measured hole. K31's ring stands (KP39); its hole is clipped as measured, 1.43% off round; nothing is resized.
- KG13 (the outline stop): the line is 2.5% of the band depth or 1 px, whichever is larger. A measure cannot be finer than the pixel grid. Must-fail control: a planted 2 px bow on a 30 px band. K06's thin rail and K14's field top pass this row.
- KG14, KG9, KG18 (material and end shape): no code reads them. A person reads each piece at 1:1 against its order's words (the end's shape, the material, anything not asked for) and writes one line in the record. That line can fail a piece. The escape track's arrow ends fail on the words; K29 take 1's unasked gold line was a fail and take 2 cleared it. `header.bar` runs the full width on all four shapes, so its ends are never seen: the words "two end caps that match" are struck from its entry and the 42 px second cut stands.
- KG16 (sizes): the order's size is a request. Sheets are planned only in the ratios the generator gives (1:1, 3:4, 4:3, 9:16, 16:9); the cutter works from what came back and checks the 180 px floor on it. KP29 confirmed.
- KG17 (an edit repaints the sheet): KP35 confirmed. Each piece stands at the take the cutter reads better; a piece that passed is replaced by an edited one only if the edited one passes too. An edit hands in only the take being edited (your rule of 10:37 AM), confirmed.
- KG19 (mirror against the light): check 5 compares what the light does not change. The two ends pass when (a) their outlines match on flipping (overlap 0.97 or more, start), (b) their marks match in count and in place within 3 px, and (c) the face matches within 10 dE with a band one bevel wide left out along the outline. Why: the light rule asks the two bevels to differ. Controls: a planted missing rivet must fail; a cap planted 6 px longer must fail. K08's thumb and scroll track and K30A's two badges are read again; what they score then stands.
- KG21 (controls): every packet carries one fold known to be seen (the veined floor's mirror line, found 3 of 3) beside the step control. A seat that finds both and misses a piece's fold means the fold is not seen there. A seat that misses a control is not proved for that kind (KP20, KP46 confirmed).
- KG23, "a transparent return", and KG26 (soft pixels): a transparent return may stand. It is cut on the alpha path with its own rows: the count of bodies at alpha 128 or more; the far field empty after loose islands under alpha 128 are dropped and counted; the bright half of check 3 run against the danger hue itself (no pink may reach a screen, key or no key); and a halo line: over dark iron and over parchment, no pixel more than 2 px outside a body changes the ground by more than 10 levels (start). Each body keeps its own joined soft edge untrimmed (KP54 confirmed). One blind card proves the halo line: the pips on parchment at phone size, one with a planted 24-level halo that must be found. K30B's six pips (6 and 9 levels) are passed on this path when the card is read and the empty dot's letter suspect is cleared (KP47, KP48).
- KG23, the other fourteen (the frame line against the band depth; the rail width; the gates with a line of 0; check 11 unproved for frames; check 10's measure; the notch and flourish sizes; G22's 1576 px cap; the purple rim samples; the stat plate's end shape; the pointer; K19's pole and crest; K20's seal socket; K17's split and key widths; the word "vial"): I do not hold their words. Send one line each: what is unruled, the reading, your pick. Your picks stand meanwhile. Three are answered by this file already: the gates with a line of 0 (KG2, KG3, KG22); check 11 for frames (KP42); the frame line against the band depth (KG11).
- KG24 (check 11 where the spec names no full range): the uses come from the composed screens, not from the spec's by-eye sizes. My side delivers a table of every part's narrowest and widest drawn size on each shape, read from the layouts of all 47 screens. Until it lands, a read at the spec's named sizes is tagged `bounded` and counts as not yet judged for the stock row; when it lands, check 11 is read again at the true uses and the slice is fitted again if needed. KP45 confirmed as a bounded read.
- KG25 (the escape track's end): the words stand: small diamond ends. Why: the bar is 8 to 12 pt high on a screen; one diamond reads at that size and a housing with a diamond set inside it does not; the Twin divider is already a gold diamond, so the family holds. The entry's size and end length are corrected to what K17C asked (1520 x 230 px, ends about 68 px). KP51 confirmed, including the change of the second reference.
- Way 2 (KP6, KP28): dropped for the gold button, confirmed. For `header.bar` and `plate.pointed`, whose own runs are far shorter than their widest use, lay both: the piece's own run as a seamless tile (R4), and way 2 with the field's grain scaled to the piece's own grain size (the cause of 12 of 12 in Packets A and B). The blind card asks what a player could see: any repeat, seam or change of material along the plate. Not a side by side of the two ways. The lay with fewer proved sightings stands; on a tie, the piece's own run.

## Part 3. The picks

Confirmed as they stand, and now rulings: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 14, 16, 17, 18, 19, 20, 21, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 38, 39, 40, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54. Confirmed with one change each, named below: 37, 41, 43.

Changed or closed by this file:

- KP12: closed by KG3.
- KP13 and KP23: by KG9. The dash is not shown with a shape fault.
- KP15: by KP42's filing line. The parts folder opens now, with a status on every piece.
- KP22: replaced by 53, as you wrote.
- KP42: three bins.
- KP43: the iron section strip takes the 165/165 px second cut (1.929 against 2). That is check 11's own first remedy, not a proposal.
- KP37: the thumb, the scroll track and (KP41) the two badges are read again under KG19 before they are counted.

## Part 4. The eleven questions of 4:33 AM

1. (i). Points are named: toe tip and heel back apart; the hand at the knuckles; the head at the crown. Your working reading of T stands (within T passes; T to 2T goes to blind readers; beyond 2T fails).
2. (i). The order test is dropped for a strike whose body travels; its clauses and the moving preview judge it. Its proof failed, so it judged nothing.
3. (i), done: the 26 forms of 10:36 AM.
4. The fan's centre line. The key stands.
5. The aim. The tell must point where the bolt goes. The kept next moment, whose javelin sits about 14 degrees off the aim, goes on the fixes list as the entry's fault.
6. The hand that holds the javelin in the moments round it. The tie goes to blind readers.
7. (i). Kept; listed as floor drift. Also read that land's own prop sheet: if its banners and berry bushes fall in the danger band there, that is a fault of the land sheet for the fixes list, not of the key.
8. The torso line judges only between upright poses; elsewhere it is a note. The chains are not charged to the new keys.
9. (i). Corners by outline and slice size; the paint difference is a reading with no gate.
10. Closed by R2 for the fold (KP2). One thing is still open and I ask it: sharpness. A floor at 2.0 px per pt is drawn enlarged on a phone at 3 px per pt. If the 2x model enlargement of K04 take 1 was made, run the floor lines on it and set one blind pair at phone size, 1:1 (R2 as it is beside a crop at 3 px per pt from the enlargement; the question: is either floor softer than its frame). Use the enlargement only if it passes the floor lines and proved seats call R2 softer. If it was not made, make it: it is the better answer if it holds.
11. Not kept until later: measure it now. One reading: the Javelineer's sole to crown in px on the upright key, over its height in L in the plan. If it differs from 290 px per L by more than 5%, the lay is laid again at the measured scale. Why: an honest hit area (LR333) is only honest at the body's true scale.

The recoloured head: yes, it takes EN18-4's lightness. The danger colour is one colour everywhere, and a lighter, pinker head reads as another colour. Move the head's median L* to EN18-4's head median and keep its own shading round that median.

## Part 5. Your proposals 6a to 6e (10:00 AM)

a. Go: K17C; the pips by KG23; check 11 on K29's three as bounded reads.
b. Go.
c. Landed: beaeda0 is origin/main (MEASURED by my fetch, 12:10 PM MT).
d. Go, with the three bins and the status line of KP42, into `references/kit/parts/` and `kit_parts.json`, so my layout writers compose from it.
e. Given in Part 1.

## What I owe from this file

- The compose tool: inset and inner shadow as the part's own values (KG6).
- The table of uses from the layouts (KG24).
- The emblem's place in the icon order (KG7).
