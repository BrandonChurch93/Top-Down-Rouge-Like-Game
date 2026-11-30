# Mails from the Rouge lite Game chat (root), 10:57 AM MT, Mon Nov 30, 2026. Fifth note, parts 2, 3 and 4 of 6: the four definitions.

Digest by the lead, not word for word (the three mails run to about 55,000 characters). The full words are in this thread's history at that time, and in the reference chat's sandbox at `r6/kit/inbox/x_kba_definitions_abcd/KBA_definitions_abcd.txt` (20,711 bytes, the cutter knight_builder_a) and `r6/kit/inbox/x_kbb_definition_d/KBB_definition_d_planted.txt` (34,672 bytes, knight_builder_b). Everything below is STATED by that chat unless marked as mine.

## Definition a: check 3, dark and bright (cutter revision 5; code `kitchecks4.py` lines 20 to 43, `kitcut7_r5.py` lines 59, 83 to 92, 794 to 803)

- Both tests: zero hits allowed; alpha above 0; hue within 18 degrees either side of the measured key (300 for magenta, 120 for green); saturation at least 141 of 255 (0.55).
- Bright: value 77 to 255 of 255 (0.30 and up), at any depth in the piece.
- Dark: value 8 to 76 of 255, and within a straight-line distance of 4 px of the nearest clear pixel (inner holes count; outside the cut box counts as clear). Below value 8 is ignored "where hue is quantized". A flagged edge pixel's RGB is recovered from the nearest solid non-key contour neighbour within 8 px, alpha kept; any candidate still visible fails at 0. Interior matching colour is untouched.
- The dark hits on record: nine pixels on seven cut files, plus two from later desk notes. RGB as recorded: K09 t2 unselected chip (10,5,12); K13a t3 gold button (9,1,9), (8,2,7), (6,0,8); K15 t1 unselected tab (14,4,12); K21 t1 iron frame (9,4,8); K21 t2 iron frame (11,4,9) (a take that does not stand); K21 t2 oak frame (14,2,11); K22 t2 grey stone frame (11,4,11); K09A t3 stat plate (9,2,7); K29 t2 land plaque (9,1,7). Each is 3.6 to 4.0 px from the nearest clear pixel. The depth of the K09A pixel and the places of any bright hits: UNKNOWN (not printed).
- MEASURED by the lead (arithmetic, sRGB to CIELAB D65, 11:00 AM MT): the eleven pixels read L* 0.5 to 1.9 and chroma C*ab 2.14 to 5.05 (the largest is the oak frame's). For scale: the key (251,12,250) mixed into black reads C* 4.9 at 4%, 7.3 at 6%, 10.9 at 8%, 15.3 at 10%, 29.3 at 16%; mixed into a dark iron edge (38,36,40) it first meets the saturation gate at about 16% (S 145, C* 31.7).

## Definition b: border depth, and the K21 take 2 oak lay

- Stock depth: from the outside of the cut box to the box of the largest closed hole (alpha under 128). Oak: 57/60/57/59 px (top/bottom/left/right). Plain spans 547/540/529/529 px. Ratios against 9.250: 9.596/9.000/9.281/8.966 (bottom and right fail).
- The holder's rib depth: paint from the first painted pixel to the first gap across each rail, the median after leaving out 200 px at each end. Oak: 55/58/56/57. The same spans then read 9.945/9.310/9.446/9.281 (all pass). The holder's own runs were 556/552/560/551 px (10.11, 9.52, 10.00, 9.67 times its bands).
- The lay uses the stock depths as its four slice widths (`band_widths` into `slice`), and scales from the stock top depth to a default 8 pt top band, or smaller to fit (`compose.py` lines 294 to 298).

## Definition c: the plate's endpoint support window

- `support = 0.085 x width + 0.14 x height` of the cropped piece: the outer ornament search region (0.085 of the width at each end) plus one pooling width (0.14 of the height). If either cap candidate is wider than that, check 5 (true cap mirror), check 8 (exports) and check 11 (joins) are UNKNOWN under stock. The window decides whether ends already found can be compared, sliced and joined; it does not move the finder's ends. "No reason written for choosing those exact two fractions."
- K17A t1 escape track: support 85.520 px (708 x 181), candidates 89/88. Widened to 92 px (diagnostic): run 524 px against 366 ordered, zero marks, check 5 passes (6.845 dE against 10; 1.639% against 5%), check 8 exports three slices; check 10 does not clear (18 of 124 rows drift over grain, worst 11.552 against 5.642); check 11 fails at both sizes (16.173 against 2.000). Grain: K28 t2 gold leaf at gain 0.35.
- K29 t1 pointed plate: support 95.935 px (791 x 205), candidates 95/96. Widened to 100 px: run 591 px against 402, check 5 passes (2.630 dE; 1.911%), checks 7 and 8 clear, check 11 passes at four phone sizes (1.783, 1.417, 1.575, 1.051 against 2.000). Check 10 does not apply to this way 2 piece.

## Definition d: planted controls in Packets H, I (parts 1 and 2) and I-T

- No check 11 was run on any planted control in Packet H or Packet I (cutter and builder both say so).
- Every planted step is +6.0 L* laid by code on the source piece, hue and alpha kept (after rounding to 8 bit: dE median 5.99 to 6.15 on the source; Packet I-T records dL median 5.86 to 6.03). Every planted fold replaces a stretch with the mirror image of the stretch just before it; no colour value changes, so no dE exists for a fold.
- The size of a mark on the card, at the planted place, is recorded for no card in any packet.
- Packet H (plates, 3 px per pt): steps Card10 (gold section strip, at ruler x 635.7, source dE median 6.15) and Card63 (small iron button, x 567.7, 6.09), each running to the right end; folds Card02 (gold strip, x 509.6) and Card48 (small iron, x 452.6), each a left 45% and its mirror.
- Packet I part 1 (borders): steps Card80 (frame_3 gold, top rail, x 267.3, second mark 361; corner join there reads 12.12 against 8.93 at the unmarked corner; rail's ordinary step median 1.46) and Card21 (evolved frame, right rail, y 245.6, second 327; 6.46 against 2.77; ordinary 1.99); folds Card54 (frame_6 bone, left rail, y 259.7; 11.05 against 5.3; ordinary 2.87) and Card61 (frame_4 stone, bottom rail, x 267.8; 6.36 against 22.21 at the unmarked corner; ordinary 3.69).
- Packet I part 2: steps Card03 (parchment frame, right rail, y 574.7; 7.01 against 1.82; ordinary 0.87) and Card10 (gold card frame, left rail, y 341.1; 6.16 against 0.79; ordinary 0.75); folds Card11 (parchment frame, bottom, x 575.6; 2.64 against 2.02; ordinary 0.54) and Card19 (gold card frame, top, x 336.8; 1.03 against 0.97; ordinary 0.71).
- Packet I-T (tie packet of pick 49, steps only): Card03 evolved frame left rail at 35%; Card09 gold card frame bottom rail at 35% (dL p5 2.6: some pixels could not take the full +6.0 L*); Card12 field.text top rail at 40%; Card16 parchment frame top rail at 40%.
- These card numbers are key facts of packets still out of the repo; they go to no reader.

## Root's notes with the definitions

1. Row 8 of the dark list (K21 t2 iron) is a take that does not stand; iron stands at take 1.
2. The lay uses the stock depths as slice widths.
3. The cutter states no reason for the two fractions of the support window.
4. Parts 5 (the 26 forms scored) and 6 (the kit, and what it asks and proposes) follow.
