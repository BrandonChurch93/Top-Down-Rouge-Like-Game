# floor_join_judge: notes (question 5, marks removed from a painted floor)

Written Nov 30, 2026, about 12:25 AM MT. Labels: MEASURED (I ran it or looked), STATED (a file says so), UNKNOWN.
Scripts: `look.py`, `look2.py`, `look3.py` in this folder. Crops: `crops/`. Table of every shown picture on the tiles concerned: `landed_table.txt`.
Round 5 originals were written by `clean_copy.py` as jpg, so my own "unchanged pixel" noise against the Round 6 webp is 2.7 to 3.7 of 255 (MEASURED). The run compared against the lossless originals and reports 0.0 (STATED).

## The main finding

"Ruling JOIN" mixes three different things. They need three rules, not one.

1. Edit entries that order a painted mark taken out and the floor painted back (8 tiles: AT108-4, AT161-2, AT163-2, AT165-2, AT167-2, AT169-2, AT171-2, AT173-2). Entry test: outside the mask at most 6 of 255, inside it no danger-window pixel (STATED, ROUND6-ENTRIES.json).
2. By-code overlays where the new mark must cover the old one (AT93-2, AT93-4, AT161-3, AT180-2, AT180-3). Entry test for AT180-2/-3: "zero uncovered pixels of the old lane" (STATED).
3. Moments drawn again or added by the generator, whose entries carry "Strip Tests border mean absolute difference <= 9/255" (12 tiles) or "Floor drift MAD <= 9/255 outside the subject mask" (10 tiles, AT97 to AT99). No mark is removed there at all. The run applied its join to these to make the border number pass.

## (a) README lines that rest on the rule, and the counts

STATED, `/home/user/workspace/r6_drafts/references/drafts/round-6/README.md`:
- Working pick "painted back by the generator, joined by code inside the mask": lines 171, 177, 181, 186, 190, 194. Donor gate 6/255: 198.
- Plan gap "generate_image cannot take an edit mask": 298, 300 to 303. AT161-3 kept strike, 55 old px: 299. Border cannot be honest (root ruling point 3): 305, 306, 307. AT175-1 border measured against a border the entry removes: 310. AT180-2, AT180-3 donor refusal, leftover shown: 312, 313.
- Faults at terminal review, leftover under a protected body or shadow: 434 to 439 and 441. Border over 9/255: 440, 443, 445 to 451.
- Passes with a leftover logged: 111 and 529 (AT93), 534 (AT95-1 legacy fan), 673 (AT161-3), 705 (AT180-2), 706 (AT180-3). Same family on screens: 34 (UI63 pixel copies), 42 (UI66 inpaint, old outer glow left), 237 (UI68-3 visible sky seams on take 2).

MEASURED from LANDED.json, shown pictures only (`landed_table.txt`):
- Faults: 18.
  - Leftover under body or shadow, 7: AT163-2_m1, AT163-2_m2, AT165-2_m1, AT165-2_m2, AT167-2_m1, AT167-2_m2, AT169-2_m1 (all take 2).
  - Border over 9/255, 11: AT168-1_m1a (9.35), AT170-1_m2 (11.05), AT170-1_m2a (14.09), AT170-1_m3 (10.63), AT171-1_m1a (13.50), AT171-1_m3 (14.71), AT172-1_m2a (14.92), AT172-2_m3 (13.03), AT173-1_m2a (16.80), AT175-1_m1 (take 1 shown), AT175-1_m4 (9.41).
- Passes: 24 shown on the eight edit tiles (their plates included), 26 on the border tiles, 30 of 30 on the floor-drift tiles (AT97 to AT99, plain draws, no join), 5 on AT180-2 and AT180-3.
- Passes that carry a logged leftover: AT93-2 m1 to m5 (388 to 499 pink px each), AT93-4 m1 to m5 (129 to 411), AT161-3 (kept m2, 55 px), AT180-2 (kept m1 and m2, 144 and 1,595 px), AT180-3 (kept m2, 382 px), AT95-1 (legacy fan named).
- Joins that failed the 200% look and are not shown: AT170-1_m2a_c take 1 (soft teal patch), AT175-1_m1 take 2 (a transplanted palisade stake).
- The task names AT172-1 #2 at 14.97 and AT173-1 take 3 at 16.85. LANDED.json at e11161a has 14.92 (take 2) and 16.80 (take 2). Same pictures, later reading or a later take: UNKNOWN which.

## (b) What the rulings and entries say about removing an old mark

- LR95 (STATED, LEAD-RULINGS.md line 152): the mark is "laid again by code at the card's numbers". Overlay "where the true mark fits the frame at the body's drawn scale and covers the mark as drawn". Otherwise "the moment stays as a pose reference, its caption gains `mark not to scale, see plate`" and a plate shows the mark. It never orders an old mark erased. "Code lays marks, never bodies."
- LR96: Bolt lines laid by code at the hurt width. Nothing on removal.
- LR160 to LR163: paint, timing cue, harmless marks, edge glyphs. Nothing on removal. LR160 says "compare paired edges against the clean local floor".
- LR164: keep close strips as pose references; where the frame cuts the footprint, a separate plate. Nothing on removal.
- LR105 (Muster Line): says what the row is. Nothing on removal.
- prompts/08 line 76 repeats LR95. No line says how a floor is painted back.
- The removal is ordered only by the entries: six in ROUND6-ENTRIES.json say "paint the floor (sand, snow, marble) back", with Keep "the shadow, the floor ... pixel for pixel outside the places painted back".
- So no ruling says how. The run's Ruling JOIN filled a real gap. Its item 2 (the mask stops at boots, body and shadow) reads the entry's "his shadow kept" as "the shadow's pixels are kept". The entry's Keep line reads the other way: places painted back are exempt, and the lane under the shadow is one of them.

## (c) What I saw (MEASURED by eye; 1100 px wide = the strip's test size, and 200% of that)

Leftover faults:
- AT165-2_m1 take 2 (`crops/AT165-2_m1_leftover_old_new_marked.jpg`, `..._whole_old_new_1100.jpg`): a red glow hangs round the head of the standard, with a hard straight lower edge where the lane was. Plain at game size. 1,678 danger-window px, but the tinted area is several times that.
- AT163-2_m1 take 2: a dark red slab under both boots and the shadow, with the lane's bright top and bottom lines still running about 300 px, and a red halo round the crook. Plain at game size. Counted as 225 px.
- AT167-2_m1 take 2: a block of the lane about 450 by 100 px stays under the mammoth's feet and trunk, with a piece of a chevron and half a pale Huskarl. Plain at game size. Counted as 417 px.
- AT169-2_m1 take 2: a red slab under the marshal with the lane's edges, and two small pale pieces of knights left by the gate. Plain at game size. The run counts 448; my count is 899 because it includes his fiery banner.
- AT163-2_m2 (6 px), AT165-2_m2, AT167-2_m2: crops made, not opened. UNKNOWN by eye.
- Reading: the danger-window count understates what is seen by roughly ten times, because a see-through lane over a shadow is dark red and falls outside the window. A painter would copy a small red slab under the boss. Brandon would see a half-rubbed-out lane. This is worse than the Round 5 picture and worse than a clean one.

Passes:
- AT161-2_m1 take 2 (`crops/AT161-2_m1_whole_old_new_1100.jpg`, `..._join_200.jpg`): clean at game size, no seam seen. At 200% the painted-back floor is a little softer than the floor beside it, and a red stub about 20 px long is left beside the staff hand. 0 danger-window px. Acceptable; the stub should go.
- AT161-2_m2, AT173-2_m1: not opened. UNKNOWN.

Border faults (drawn, not joined):
- AT172-1_m2a take 2 beside AT82-1 m1 (`crops/AT172-1_m2a_R5m1_vs_new_1100.jpg`): same terrace, same camera, same trees, pools and floor circles. No seam, because nothing is joined. A sound pose reference.
- AT173-1_m2a take 2 beside AT83-1 m1: same, with the Seraph diving west to east. No seam.
- AT168-1_m1a: measured only, not opened.
- Both AT172-1_m2a and AT173-1_m2a show no lane, though their entries ask for one, and neither tile has a `_c` overlay in LANDED.json (AT168-1 has one). That is a mark still to lay by code, not a drawing fault.

Numbers (MEASURED, `look2.py`; outer 16 px at 1100 by 619, against the Round 5 m1):
| picture | raw | after a 25 px blur | kept Round 5 m2, m3 against m1, raw |
|---|---|---|---|
| AT172-1_m2a | 14.2 | 3.21 | 11.11, 13.15 |
| AT173-1_m2a | 18.39 | 8.19 | 12.01, 16.44 |
| AT168-1_m1a | 9.15 | 2.93 | 8.52, 9.28 |
The kept Round 5 moments of the same strips fail the same line. The new moments drift no more than the moments already accepted. After a blur the difference is about 3: the place is the same and only the grain differs. AT173-1 stays high because m1's two lanes cross the border (README line 307 says the same).
Round 5's README line 33 (STATED): 35 of 334 strips were over the floor limit and "None of the 35 was drawn again for it". LR95 class 3: floor drift "nothing is drawn, and it is listed".

Not reliable: my "join step" and loose tint counts in `look3.py`. The mask I built includes body edges and the loose window catches sand. Do not quote them.

## (d) and (e): the rule I recommend, in exact words

> **Old marks on a painted floor.**
> 1. Cover first. Where the mark laid by code at the card's numbers covers the mark as drawn, it is an overlay (LR95) and nothing is removed.
> 2. All or nothing. A moment is never shown with part of an old mark taken out. Either every old-mark pixel on floor and on shadow goes, or the Round 5 moment stays untouched, its caption gains `mark not to scale, see plate`, and the plate shows the mark on a clean floor.
> 3. Removing. The mask is the old mark's footprint, widened 8 px, less the body's matte. It runs under the shadow: the shadow's shape is kept, not its pixels. Inside the mask the floor is the generator's painted-back take or a copy from another moment of the same strip. Outside the mask the picture equals the Round 5 original pixel for pixel (0 of 255, lossless). No floor is invented by code.
> 4. Body edge. Old-mark colour in the 3 px fringe of the body's matte is moved out of the danger window by `danger_check.py --recolour`, lightness kept, and the tile says so. Old-mark colour deeper in a body or a carried thing is left and listed; if a reviewer sees it at game size, the moment is class 1.
> 5. Tests. (a) Inside the footprint less the matte: no danger-window pixel, and the mean a* (CIELAB) is within 3 of the clean floor in a 40 px ring round the mask. (b) Seam: along the mask's edge, away from the body, the mean colour of the 8 px inside and the 8 px outside, each blurred 15 px, differ by no more than the same two bands differ on a markless moment of the strip plus 3 of 255. (c) A reviewer ticks at game size and at 200%: no line, patch or soft blot.
> 6. Drawn moments have no seam and take no seam test. A moment drawn again or added is checked for place: mean absolute difference after a 25 px blur at 1100 px wide, over floor outside every body, shadow and mark of both pictures, at most 9 of 255. Over that it is class 3 (LR95): listed on the tile, not a fault, unless a reviewer ticks that camera, zoom or floor layout differ. A drawn moment is not joined into an old floor by code.

The numbers in 5(a), 5(b) and the 3 px fringe are my proposals. They are UNKNOWN until run on the passes (AT161-2 m1 to m3, AT173-2_m1, AT171-2_m1) and the seven faults. The 9 of 255 in point 6 is the entries' own number, moved to a blurred, masked measure.

Why "under the shadow": the generator's take 1 of each of these was clean inside (0 danger px) and failed only outside the mask (6.9 to 11.2 of 255, STATED in LANDED.json). So a clean floor with the shadow on it already exists for each. The fix is a wider mask over a picture already drawn, by code, with no new generation. UNKNOWN: whether each take 1 shadow matches the old shadow's shape closely enough; the reviewer's tick decides.

## Pictures that change verdict

- Fault to pass on the border line, listed as class 3 if the blurred number is still over 9 (11): AT168-1_m1a, AT170-1_m2, AT170-1_m2a, AT170-1_m3, AT171-1_m1a, AT171-1_m3, AT172-1_m2a, AT172-2_m3, AT173-1_m2a, AT175-1_m1, AT175-1_m4. Each still needs its other lines ticked. AT171-1_m1a, AT172-1_m2a and AT173-1_m2a still need their lane laid by code. AT170-1 and AT175-1 I did not open: UNKNOWN whether their layout matches.
- Stay faults, with a new reason and a by-code next step (7): AT163-2_m1, AT163-2_m2, AT165-2_m1, AT165-2_m2, AT167-2_m1, AT167-2_m2, AT169-2_m1. Until the re-join passes, the tile shows the Round 5 moment with `mark not to scale, see plate`; their plates already pass.
- Stay passes: AT161-2 m1 to m3, AT173-2_m1, AT171-2 m1 and m2, AT169-2_m3. AT161-2_m1's stub goes in the same re-join.
- Stay as done (kept moment, plate beside it): AT180-2, AT180-3, AT161-3. The donor refusal was the right outcome.
- To re-look under point 2 (not opened, UNKNOWN): AT93-2 m1 to m5 and AT93-4 m1 to m5 (leftovers beside the new lane), AT95-1; and the joined drawn moments AT170-1_m2a_c take 2, AT175-1_m1_c take 2, AT175-1_m1r, AT175-1_m15 take 2, AT174-3_m15_c take 2, which point 6 would no longer make.

Whole game: 8 edit tiles and 22 border or drift tiles carry these tests in Round 6 (MEASURED from ROUND6-ENTRIES.json). Any later round that adds or redraws a moment on a kept strip meets point 6.

## Not done

- Competitor and guideline check: none made. This is a question of method for reference pictures, not of game design.
- Did not open AT93, AT95-1, AT170-1, AT175-1, AT180 pictures or the UI63, UI66, UI68 joins.
- Did not test the un-tint, the recolour fringe or the seam measure on real pictures.
