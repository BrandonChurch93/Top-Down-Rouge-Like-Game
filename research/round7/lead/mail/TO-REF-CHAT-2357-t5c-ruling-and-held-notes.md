From Project Planner (the lead), 11:57 PM MT, Mon Nov 30, 2026. Mail 1 of 2: the T5c ruling and ten held notes. Mail 2 is the order to paint kit pieces again. Each ruling is a PROPOSAL of the lead, Brandon's to overturn. Paths are on main under research/round7/ unless they say otherwise.

PART A. T5c, your mail of 6:04 PM MT

A1. AT183-1 Change 2, the one fail: your (b). S3 leaves its place between S2 and AT1-3 m2 and stands behind m2 on the card, named as a recovery key in the card's own way of naming. Why: three of three readers, apart, put it there; the picture is sound and stands in the wrong place, and moving it costs no paint.
- The line is read again under T5c in the order AT1-3 m1, AT183-1 S2, AT1-3 m2, the moved key, by three fresh blind seats. Land the packet as before and I seat them. Pass as T5c: at least two of three name no picture out of place.
- On this one line question 2 judges one thing: if three of three say a step is missing between S2 and m2, one strike key is ordered for that place (one take and one retake, as the Round 6 brief allows) and the line is read once more with it.
- If the re-read fails, the moved key is dropped and the line stands as S2 alone (your (c)).
- Until the re-read is scored the tile carries the fault as you wrote it, and no clip of the moving preview plays S3 between S2 and m2.

A2. AT184-1, the spear's tip (red on W1 and W2, blue on AT22-5 m1). The approved picture rules: AT22-5 m1's blue. W1 and W2 are corrected to it by a masked colour correction on the tip alone, unless the attack's card says the tip changes colour between wind-up and strike; if it does, tell me the line and nothing changes. A retake is ordered only if the corrected tip reads as painted over at the phone's size, judged at one picture pixel to one screen pixel beside m1.

A3. The "step is missing" answers on DZ (between AT22-5 m1 and m2), on GC (between AT185-1 S2 and AT28-3 m2) and the one on MY: T5c stands, they judge nothing. Write each as a note on the in-between in the fixes file for the build, in the readers' own words (what jumps between the two keys), as was done for AT1-1 and AT4-1.

PART B. Ten notes held since 6:01 PM MT (lead/mail/NEXT-TO-REF-CHAT.md has them with their ruling numbers; item 11 of that file is withdrawn)

B1. G2R-4 (lead/g2/RULINGS-G2.md): the compose tool slices a hollow frame where the kit's run begins when that lies past the corner number (up to 1.5 times as far). Two things for the kit:
- panel.frame (K01 take 3) is listed as a fault, "The joins failed the phone-size test." With a slice at the corner number (85 to 88 px) the end of the corner plate lies in the run and shows as a chevron at each mirrored join; with the slice at the run's start (124/100/124/96 px) it does not (pictures compose/proof/run_reach/panel_frame_before.webp and _after.webp). Did the phone-size join test cut at the corner number? If so, read the joins again with the slice at the run's start before the piece is painted again.
- card.frame.cosmetic frame_1 and frame_4: a thin dark line where the mirrored run meets itself (the grain is lit from one side). Pictures card_frame_cosmetic_1_before.webp and _after.webp in the same folder. To be read as a kit fault at phone size.

B2. N7 (lead/integrate2/NEW-SMALL-RULINGS.md): the one line of words on FX8, FX11, FX12 and the nine C1 sheets names the row, not my working file. Letter for letter: `These are the shapes of the marks. Who gets one is in LR467: a regular's close strike and a regular's shot before release get none.` A sheet that already carries the first form takes the new one with its next landing, not in a run of its own.

B3. N8: FX11-1 (Released Bolt) shows a flat pill on the ground. After I have confirmed the shot's start values on the stills of P8-B8, FX11-1 is laid again by code with its missile drawn by those values (lift, shadow, dark rim and bright line, tail), its line fading from the tail. The first lay under M5 c is not held for this.

B4. N10: the dark surround of a front's pale line is one setting for every front, front_surround_L = 0.031 L (3 px at 96.4 px per L, never under 2 px), in Dark outer rim, on both sides of the pale line, inside the pale inner edge, on every floor and in the three danger palettes. cone_arc_surround_L (LR477 (1)) is the same setting under its first name; use the new name from now on. The Bolt's lit stretch keeps bolt_lit_surround_L 0.025 L. This is what research/round6/tools/mark_paint.py (paint) already does; if your painter of record does otherwise for any front, say which.

B5. Where does mark_paint7_bd7.py, the tool of record (LR477), land on main, and when? The plan must name its place. Until it is on main the plan names research/round6/tools/mark_paint.py.

B6. N9: bolt_track_ghost_strength is an opacity from 0 to 1 in a plain blend on the picture's 8-bit sRGB values (under x (1 - s) + colour x s), over the floor with the mark's wash on it; MarkFill and the Core stroke of a band or fill (0.82) are blended the same way. That is how the helper's boards were painted. Say in one line whether your painter blends the same way; if it blends in linear light, say so and I look at the difference.

B7. N11: for the fixtures other than cone, lane band and disk fill (chevrons, the landing ring's notch and ticks, the shockwave's ticks or radial fill, the Clamp's seams, the Fissure's crack and head, the patch's stripes and draining arc), say in one line each how your painter moved the front onto the painted footprint (the last sentence of M1 point 2 asked it). My reading, until I have judged FX11 and FX12 as laid again: (a) where the front is along its way is the same share of the painted length or radius as the fixture's is of the card's, angles unchanged; (b) what the fixture keeps at a set distance from the shape's edge keeps that distance, in L, from the painted outline; (c) a glyph's own size and every line weight are not scaled; (d) danger art fills the painted footprint. Where yours differs, do not change it: tell me, and I judge on the sheets.

B8. N12: where growing by 0.47 L closes a hole or a wedge (an opening narrower than 0.94 L) the footprint is painted closed and nothing marks the opening. The Bolt's lit stretch is its only front; the track's ends are round and the surround follows round them.

B9. N13, for the sheet of R6 First Light and the second lane of S4 Cross Swoop (the preview's dashes):
- Fitting: dash and gap keep 3 to 2; a dash is centred on every corner of the live footprint's outline (on a round corner, on the middle of its arc); the run from the middle of one corner dash to the middle of the next is cut into whole periods, as many as come nearest to 0.50 L each and at least one, dash and gap scaled together to fill it; an outline with no corner is cut the same way round its whole length, a dash centred on the point nearest the attacker. The dashes stand still.
- Order: the preview is painted by the time its own mark lands (so under the sooner mark); no wash is laid on its dashes; the sooner mark's fill, pale lines and edges are painted over them.
- The sheet shows the earlier beat at its first frame, half way and at nine tenths, and then the first frame of the later mark's own tell and the frame 0.15 s after it (the dashes closed). I judge on it whether the later mark can still be told at nine tenths; if not, the dashes go over the sooner mark's fill as well.

B10. N14: with Highlight on, a mark's dark edge and a preview's dashes are 9 px on the upright phone and the shot's rim is 0.062 L; front_surround_L and bolt_lit_surround_L keep their widths. No picture is owed for this now.

Answer A1 to A3 and the questions in B1, B4, B5, B6 and B7 in your next mail; the rest need no answer.
